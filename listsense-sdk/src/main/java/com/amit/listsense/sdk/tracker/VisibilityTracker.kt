package com.amit.listsense.sdk.tracker

import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.View
import androidx.recyclerview.widget.RecyclerView
import com.amit.listsense.sdk.models.ListSenseEvent
import com.amit.listsense.sdk.models.ListSenseEventType
import com.amit.listsense.sdk.models.ListSenseItem
import com.amit.listsense.sdk.models.ListSenseSettings
import kotlin.math.max
import kotlin.math.min

internal class VisibilityTracker(
    private val recyclerView: RecyclerView,
    private val listId: String,
    private val appPackageName: String,
    private val anonymousUserId: String,
    private val sessionId: String,
    private val itemProvider: (position: Int) -> ListSenseItem?,
    private val settingsProvider: () -> ListSenseSettings,
    private val onEventCreated: (ListSenseEvent) -> Unit
) {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var pendingVisibilityCheck: Runnable? = null
    private var isTracking = false

    private val visibleItems: MutableMap<String, VisibleItemState> = mutableMapOf()

    private data class VisibleItemState(
        val item: ListSenseItem,
        val startedAtMs: Long
    )

    private val scrollListener = object : RecyclerView.OnScrollListener() {

        override fun onScrolled(recyclerView: RecyclerView, dx: Int, dy: Int) {
            super.onScrolled(recyclerView, dx, dy)
            scheduleVisibilityCheck()
        }

        override fun onScrollStateChanged(recyclerView: RecyclerView, newState: Int) {
            super.onScrollStateChanged(recyclerView, newState)

            if (newState == RecyclerView.SCROLL_STATE_IDLE) {
                evaluateVisibility()
            }
        }
    }

    fun start() {
        if (isTracking) {
            return
        }

        isTracking = true
        recyclerView.addOnScrollListener(scrollListener)

        recyclerView.post {
            evaluateVisibility()
        }
    }

    fun stop() {
        if (!isTracking) {
            return
        }

        isTracking = false
        recyclerView.removeOnScrollListener(scrollListener)

        pendingVisibilityCheck?.let { runnable ->
            mainHandler.removeCallbacks(runnable)
        }

        pendingVisibilityCheck = null

        finalizeAllVisibleItems()
    }

    private fun scheduleVisibilityCheck() {
        pendingVisibilityCheck?.let { runnable ->
            mainHandler.removeCallbacks(runnable)
        }

        val visibilityCheck = Runnable {
            pendingVisibilityCheck = null
            evaluateVisibility()
        }

        pendingVisibilityCheck = visibilityCheck

        val delayMs = settingsProvider().visibilityCheckDelayMs
        mainHandler.postDelayed(visibilityCheck, delayMs)
    }

    private fun evaluateVisibility() {
        if (!isTracking) {
            return
        }

        val settings = settingsProvider()
        val now = SystemClock.elapsedRealtime()
        val currentlyVisibleItemIds = mutableSetOf<String>()

        for (childIndex in 0 until recyclerView.childCount) {
            val itemView = recyclerView.getChildAt(childIndex)
            val position = recyclerView.getChildAdapterPosition(itemView)

            if (position == RecyclerView.NO_POSITION) {
                continue
            }

            val item = itemProvider(position) ?: continue
            val visiblePercentage = calculateVisiblePercentage(itemView)

            if (visiblePercentage < settings.minVisiblePercentage) {
                continue
            }

            currentlyVisibleItemIds.add(item.itemId)

            if (!visibleItems.containsKey(item.itemId)) {
                visibleItems[item.itemId] = VisibleItemState(
                    item = item,
                    startedAtMs = now
                )
            }
        }

        val itemsThatAreNoLongerVisible = visibleItems.keys.filter { itemId ->
            itemId !in currentlyVisibleItemIds
        }

        itemsThatAreNoLongerVisible.forEach { itemId ->
            val visibleItemState = visibleItems.remove(itemId) ?: return@forEach
            val visibleTimeMs = now - visibleItemState.startedAtMs

            createItemViewEvent(
                item = visibleItemState.item,
                visibleTimeMs = visibleTimeMs
            )
        }
    }

    private fun calculateVisiblePercentage(itemView: View): Int {
        if (itemView.height <= 0) {
            return 0
        }

        val recyclerViewTop = recyclerView.paddingTop
        val recyclerViewBottom = recyclerView.height - recyclerView.paddingBottom

        val visibleTop = max(itemView.top, recyclerViewTop)
        val visibleBottom = min(itemView.bottom, recyclerViewBottom)

        val visibleHeight = max(0, visibleBottom - visibleTop)

        return ((visibleHeight.toFloat() / itemView.height.toFloat()) * 100)
            .toInt()
            .coerceIn(0, 100)
    }

    private fun createItemViewEvent(
        item: ListSenseItem,
        visibleTimeMs: Long
    ) {
        val settings = settingsProvider()

        val eventType = when {
            visibleTimeMs < settings.skipThresholdMs -> {
                ListSenseEventType.SKIPPED
            }

            visibleTimeMs >= settings.highAttentionThresholdMs -> {
                ListSenseEventType.HIGH_ATTENTION
            }

            else -> {
                ListSenseEventType.ITEM_VIEW
            }
        }

        val event = ListSenseEvent(
            appPackageName = appPackageName,
            anonymousUserId = anonymousUserId,
            sessionId = sessionId,
            listId = listId,
            itemId = item.itemId,
            itemType = item.itemType,
            position = item.position,
            eventType = eventType,
            visibleTimeMs = visibleTimeMs,
            action = null,
            hasText = !item.contentText.isNullOrBlank()
        )

        onEventCreated(event)
    }

    private fun finalizeAllVisibleItems() {
        val now = SystemClock.elapsedRealtime()

        visibleItems.values.forEach { visibleItemState ->
            val visibleTimeMs = now - visibleItemState.startedAtMs

            createItemViewEvent(
                item = visibleItemState.item,
                visibleTimeMs = visibleTimeMs
            )
        }

        visibleItems.clear()
    }
}