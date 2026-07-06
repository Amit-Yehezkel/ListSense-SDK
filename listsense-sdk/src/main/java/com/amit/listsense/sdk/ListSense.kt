package com.amit.listsense.sdk

import android.content.Context
import androidx.recyclerview.widget.RecyclerView
import com.amit.listsense.sdk.events.EventQueue
import com.amit.listsense.sdk.models.ListSenseEvent
import com.amit.listsense.sdk.models.ListSenseEventType
import com.amit.listsense.sdk.models.ListSenseItem
import com.amit.listsense.sdk.models.ListSenseSettings
import com.amit.listsense.sdk.network.EventSender
import com.amit.listsense.sdk.network.NetworkClient
import com.amit.listsense.sdk.network.RemoteConfigFetcher
import com.amit.listsense.sdk.rules.ContentCheckResult
import com.amit.listsense.sdk.rules.ContentRuleAction
import com.amit.listsense.sdk.rules.ContentRuleEngine
import com.amit.listsense.sdk.settings.SettingsManager
import com.amit.listsense.sdk.storage.AnonymousUserManager
import com.amit.listsense.sdk.tracker.VisibilityTracker
import java.util.UUID
import java.util.concurrent.atomic.AtomicInteger

object ListSense {

    private const val DEFAULT_BASE_URL = "http://10.0.2.2:8000/"
    private const val AUTO_FLUSH_BATCH_SIZE = 5
    private const val MAX_FLUSH_BATCH_SIZE = 50

    private const val DEFAULT_LIST_ID = "default_list"
    private const val UNKNOWN_PACKAGE_NAME = "unknown"
    private const val UNKNOWN_USER_ID = "unknown"

    @Volatile
    private var initialized: Boolean = false

    @Volatile
    private var remoteConfigReady: Boolean = false

    private var apiKey: String? = null
    private var appPackageName: String = UNKNOWN_PACKAGE_NAME
    private var anonymousUserId: String = UNKNOWN_USER_ID

    private val trackers: MutableMap<String, VisibilityTracker> = mutableMapOf()
    private val listSessions: MutableMap<String, String> = mutableMapOf()

    private val eventQueue = EventQueue()
    private val contentRuleEngine = ContentRuleEngine()
    private val settingsManager = SettingsManager()

    private var eventSender: EventSender? = null
    private var remoteConfigFetcher: RemoteConfigFetcher? = null

    private val flushLock = Any()
    private val readyLock = Any()
    private val readyCallbacks: MutableList<() -> Unit> = mutableListOf()

    @Volatile
    private var flushInProgress: Boolean = false

    fun init(
        context: Context,
        apiKey: String,
        baseUrl: String = DEFAULT_BASE_URL,
        onReady: (() -> Unit)? = null
    ) {
        val cleanedApiKey = apiKey.trim()

        if (cleanedApiKey.isBlank()) {
            initialized = false
            remoteConfigReady = false
            onReady?.invoke()
            return
        }

        val appContext = context.applicationContext
        val normalizedBaseUrl = normalizeBaseUrl(baseUrl)
        val api = NetworkClient.create(normalizedBaseUrl)

        resetRuntimeState()

        synchronized(readyLock) {
            remoteConfigReady = false
        }

        eventQueue.initialize(
            context = appContext,
            apiKey = cleanedApiKey
        )

        this.apiKey = cleanedApiKey
        this.appPackageName = appContext.packageName
        this.anonymousUserId = AnonymousUserManager.getOrCreateAnonymousUserId(appContext)
        this.eventSender = EventSender(api = api)
        this.remoteConfigFetcher = RemoteConfigFetcher(api = api)
        this.initialized = true

        refreshRemoteConfig(
            onComplete = {
                markReady()

                // Try to resend locally saved events from previous app sessions.
                flushEventsInternal()

                onReady?.invoke()
            }
        )
    }

    fun onReady(callback: () -> Unit) {
        val shouldRunImmediately = synchronized(readyLock) {
            if (initialized && remoteConfigReady) {
                true
            } else {
                readyCallbacks.add(callback)
                false
            }
        }

        if (shouldRunImmediately) {
            callback()
        }
    }

    fun refreshRemoteConfig() {
        if (!initialized) {
            return
        }

        refreshRemoteConfig(onComplete = null)
    }

    fun attachToRecyclerView(
        recyclerView: RecyclerView,
        listId: String,
        itemProvider: (position: Int) -> ListSenseItem?
    ) {
        if (!initialized) {
            return
        }

        val resolvedListId = resolveListId(listId)

        trackers[resolvedListId]?.stop()

        val sessionId = getOrCreateSessionId(resolvedListId)

        val tracker = VisibilityTracker(
            recyclerView = recyclerView,
            listId = resolvedListId,
            appPackageName = appPackageName,
            anonymousUserId = anonymousUserId,
            sessionId = sessionId,
            itemProvider = itemProvider,
            settingsProvider = {
                settingsManager.getSettings()
            },
            onEventCreated = { event ->
                enqueueEvent(event)
            }
        )

        trackers[resolvedListId] = tracker
        tracker.start()
    }

    fun detachFromRecyclerView(listId: String) {
        val resolvedListId = resolveListId(listId)

        trackers.remove(resolvedListId)?.stop()
        listSessions.remove(resolvedListId)

        flushEvents()
    }

    fun checkItemContent(
        itemId: String,
        contentText: String?,
        listId: String? = null,
        itemType: String? = null,
        position: Int? = null
    ): ContentCheckResult {
        if (!initialized) {
            return ContentCheckResult(allowed = true)
        }

        val cleanedItemId = itemId.trim()

        if (cleanedItemId.isBlank()) {
            return ContentCheckResult(
                allowed = true,
                reason = "INVALID_ITEM_ID"
            )
        }

        val result = contentRuleEngine.check(contentText)

        if (result.matchedWords.isNotEmpty()) {
            val resolvedListId = resolveListId(listId)
            val resolvedSessionId = getOrCreateSessionId(resolvedListId)

            val event = ListSenseEvent(
                appPackageName = appPackageName,
                anonymousUserId = anonymousUserId,
                sessionId = resolvedSessionId,
                listId = resolvedListId,
                itemId = cleanedItemId,
                itemType = itemType,
                position = position,
                eventType = getContentEventType(result.action),
                visibleTimeMs = null,
                action = result.action?.name,
                hasText = !contentText.isNullOrBlank(),
                matchedWord = result.matchedWords.firstOrNull(),
                ruleAction = result.action?.name,
                reason = result.reason
            )

            enqueueEvent(event)
        }

        return result
    }

    fun trackItemAction(
        itemId: String,
        action: String,
        listId: String? = null
    ) {
        if (!initialized) {
            return
        }

        val cleanedItemId = itemId.trim()
        val cleanedAction = action.trim()

        if (cleanedItemId.isBlank() || cleanedAction.isBlank()) {
            return
        }

        val resolvedListId = resolveListId(listId)
        val resolvedSessionId = getOrCreateSessionId(resolvedListId)

        val event = ListSenseEvent(
            appPackageName = appPackageName,
            anonymousUserId = anonymousUserId,
            sessionId = resolvedSessionId,
            listId = resolvedListId,
            itemId = cleanedItemId,
            itemType = null,
            position = null,
            eventType = ListSenseEventType.ITEM_ACTION,
            visibleTimeMs = null,
            action = cleanedAction,
            hasText = null
        )

        enqueueEvent(event)
    }

    fun flushEvents() {
        flushEventsInternal()
    }

    fun isInitialized(): Boolean {
        return initialized
    }

    private fun refreshRemoteConfig(onComplete: (() -> Unit)?) {
        val pendingRequests = AtomicInteger(2)

        val markRequestFinished = {
            val remainingRequests = pendingRequests.decrementAndGet()

            if (remainingRequests == 0) {
                onComplete?.invoke()
            }
        }

        fetchRemoteSettings(onFinished = markRequestFinished)
        fetchRemoteRules(onFinished = markRequestFinished)
    }

    private fun fetchRemoteSettings(onFinished: () -> Unit) {
        val resolvedApiKey = apiKey
        val fetcher = remoteConfigFetcher

        if (resolvedApiKey.isNullOrBlank() || fetcher == null) {
            onFinished()
            return
        }

        fetcher.fetchSettings(
            apiKey = resolvedApiKey,
            onSuccess = { settings ->
                settingsManager.updateSettings(settings)
                onFinished()
            },
            onFailure = {
                // If remote settings fail, the SDK keeps using safe local defaults.
                onFinished()
            }
        )
    }

    private fun fetchRemoteRules(onFinished: () -> Unit) {
        val resolvedApiKey = apiKey
        val fetcher = remoteConfigFetcher

        if (resolvedApiKey.isNullOrBlank() || fetcher == null) {
            onFinished()
            return
        }

        fetcher.fetchRules(
            apiKey = resolvedApiKey,
            onSuccess = { rules ->
                contentRuleEngine.updateRules(rules)
                onFinished()
            },
            onFailure = {
                // If remote rules fail, the SDK allows content and keeps the host app running.
                onFinished()
            }
        )
    }

    private fun enqueueEvent(event: ListSenseEvent) {
        eventQueue.enqueue(event)
        autoFlushIfNeeded()
    }

    private fun autoFlushIfNeeded() {
        if (eventQueue.size() >= AUTO_FLUSH_BATCH_SIZE) {
            flushEventsInternal()
        }
    }

    private fun flushEventsInternal() {
        val resolvedApiKey = apiKey
        val sender = eventSender
        val pendingEvents = eventQueue.getPendingEvents(
            limit = MAX_FLUSH_BATCH_SIZE
        )

        if (resolvedApiKey.isNullOrBlank() || sender == null || pendingEvents.isEmpty()) {
            return
        }

        val shouldStartFlush = synchronized(flushLock) {
            if (flushInProgress) {
                false
            } else {
                flushInProgress = true
                true
            }
        }

        if (!shouldStartFlush) {
            return
        }

        val eventIdsToRemove = pendingEvents
            .map { event -> event.eventId }
            .toSet()

        sender.sendEvents(
            apiKey = resolvedApiKey,
            events = pendingEvents,
            onSuccess = { _, _ ->
                eventQueue.removeEvents(eventIdsToRemove)
                markFlushFinished()
                autoFlushIfNeeded()
            },
            onFailure = {
                // Keep events in the local queue.
                // They will be retried on the next flush or next app start.
                markFlushFinished()
            }
        )
    }

    private fun markFlushFinished() {
        synchronized(flushLock) {
            flushInProgress = false
        }
    }

    private fun markReady() {
        val callbacksToRun = synchronized(readyLock) {
            remoteConfigReady = true

            val callbacks = readyCallbacks.toList()
            readyCallbacks.clear()

            callbacks
        }

        callbacksToRun.forEach { callback ->
            callback()
        }
    }

    private fun getContentEventType(action: ContentRuleAction?): ListSenseEventType {
        return when (action) {
            ContentRuleAction.HIDE -> ListSenseEventType.CONTENT_BLOCKED
            ContentRuleAction.WARNING -> ListSenseEventType.CONTENT_WARNING
            ContentRuleAction.MARK_ONLY -> ListSenseEventType.CONTENT_MARKED
            null -> ListSenseEventType.CONTENT_MARKED
        }
    }

    private fun getOrCreateSessionId(listId: String): String {
        return listSessions.getOrPut(listId) {
            UUID.randomUUID().toString()
        }
    }

    private fun resolveListId(listId: String?): String {
        val cleanedListId = listId.orEmpty().trim()

        if (cleanedListId.isBlank()) {
            return DEFAULT_LIST_ID
        }

        return cleanedListId
    }

    private fun normalizeBaseUrl(baseUrl: String): String {
        val cleanedBaseUrl = baseUrl.trim().ifBlank {
            DEFAULT_BASE_URL
        }

        return if (cleanedBaseUrl.endsWith("/")) {
            cleanedBaseUrl
        } else {
            "$cleanedBaseUrl/"
        }
    }

    private fun resetRuntimeState() {
        trackers.values.forEach { tracker ->
            tracker.stop()
        }

        trackers.clear()
        listSessions.clear()
        contentRuleEngine.updateRules(emptyList())
        settingsManager.updateSettings(ListSenseSettings())

        synchronized(flushLock) {
            flushInProgress = false
        }
    }
}