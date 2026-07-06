package com.amit.listsense.sdk.events

import com.amit.listsense.sdk.models.ListSenseEvent

internal class EventQueue {

    private val pendingEvents: MutableList<ListSenseEvent> = mutableListOf()

    @Synchronized
    fun enqueue(event: ListSenseEvent) {
        pendingEvents.add(event)
    }

    @Synchronized
    fun getPendingEvents(): List<ListSenseEvent> {
        // Return a copy so external code cannot modify the internal queue directly.
        return pendingEvents.toList()
    }

    @Synchronized
    fun removeEvents(eventIds: Set<String>) {
        if (eventIds.isEmpty()) {
            return
        }

        pendingEvents.removeAll { event ->
            event.eventId in eventIds
        }
    }

    @Synchronized
    fun clear() {
        pendingEvents.clear()
    }

    @Synchronized
    fun size(): Int {
        return pendingEvents.size
    }
}