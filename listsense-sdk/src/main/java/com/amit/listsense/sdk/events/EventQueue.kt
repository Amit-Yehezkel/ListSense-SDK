package com.amit.listsense.sdk.events

import android.content.Context
import android.content.SharedPreferences
import com.amit.listsense.sdk.models.ListSenseEvent
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken

internal class EventQueue {

    companion object {
        private const val PREFERENCES_PREFIX = "listsense_event_queue_"
        private const val KEY_PENDING_EVENTS = "pending_events"

        // Prevent unlimited local growth if the device is offline for a long time.
        private const val MAX_PENDING_EVENTS = 200
    }

    private val gson = Gson()
    private val pendingEvents: MutableList<ListSenseEvent> = mutableListOf()

    private var sharedPreferences: SharedPreferences? = null

    @Synchronized
    fun initialize(
        context: Context,
        apiKey: String
    ) {
        val queueNamespace = apiKey.hashCode().toString()

        sharedPreferences = context.applicationContext.getSharedPreferences(
            "${PREFERENCES_PREFIX}${queueNamespace}",
            Context.MODE_PRIVATE
        )

        pendingEvents.clear()
        pendingEvents.addAll(readEventsFromStorage())

        trimQueueIfNeeded()
        persistEvents()
    }

    @Synchronized
    fun enqueue(event: ListSenseEvent) {
        pendingEvents.add(event)

        trimQueueIfNeeded()
        persistEvents()
    }

    @Synchronized
    fun getPendingEvents(limit: Int = Int.MAX_VALUE): List<ListSenseEvent> {
        if (limit <= 0) {
            return emptyList()
        }

        // Return a copy so external code cannot modify the internal queue directly.
        return pendingEvents.take(limit)
    }

    @Synchronized
    fun removeEvents(eventIds: Set<String>) {
        if (eventIds.isEmpty()) {
            return
        }

        val removed = pendingEvents.removeAll { event ->
            event.eventId in eventIds
        }

        if (removed) {
            persistEvents()
        }
    }

    @Synchronized
    fun clear() {
        pendingEvents.clear()
        persistEvents()
    }

    @Synchronized
    fun size(): Int {
        return pendingEvents.size
    }

    private fun trimQueueIfNeeded() {
        if (pendingEvents.size <= MAX_PENDING_EVENTS) {
            return
        }

        val eventsToRemove = pendingEvents.size - MAX_PENDING_EVENTS

        repeat(eventsToRemove) {
            pendingEvents.removeAt(0)
        }
    }

    private fun persistEvents() {
        val preferences = sharedPreferences ?: return

        val json = gson.toJson(pendingEvents)

        preferences
            .edit()
            .putString(KEY_PENDING_EVENTS, json)
            .apply()
    }

    private fun readEventsFromStorage(): List<ListSenseEvent> {
        val preferences = sharedPreferences ?: return emptyList()

        val json = preferences.getString(KEY_PENDING_EVENTS, null)

        if (json.isNullOrBlank()) {
            return emptyList()
        }

        return try {
            val type = object : TypeToken<List<ListSenseEvent>>() {}.type
            gson.fromJson<List<ListSenseEvent>>(json, type) ?: emptyList()
        } catch (exception: Exception) {
            emptyList()
        }
    }
}