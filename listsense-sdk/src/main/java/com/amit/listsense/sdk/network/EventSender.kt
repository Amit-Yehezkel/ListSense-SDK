package com.amit.listsense.sdk.network

import com.amit.listsense.sdk.models.ListSenseEvent
import com.amit.listsense.sdk.network.models.EventsBatchRequest
import com.amit.listsense.sdk.network.models.EventsBatchResponse
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response

internal class EventSender(
    private val api: ListSenseApi
) {

    fun sendEvents(
        apiKey: String,
        events: List<ListSenseEvent>,
        onSuccess: (acceptedEvents: Int, totalStoredEvents: Int) -> Unit,
        onFailure: (Throwable) -> Unit
    ) {
        if (events.isEmpty()) {
            return
        }

        val request = EventsBatchRequest(
            apiKey = apiKey,
            events = events
        )

        api.sendEventsBatch(request).enqueue(object : Callback<EventsBatchResponse> {

            override fun onResponse(
                call: Call<EventsBatchResponse>,
                response: Response<EventsBatchResponse>
            ) {
                if (!response.isSuccessful) {
                    onFailure(createServerError(response))
                    return
                }

                val body = response.body()

                if (body == null) {
                    onFailure(IllegalStateException("Empty response body from events endpoint"))
                    return
                }

                onSuccess(
                    body.acceptedEvents,
                    body.totalStoredEvents
                )
            }

            override fun onFailure(
                call: Call<EventsBatchResponse>,
                throwable: Throwable
            ) {
                onFailure(throwable)
            }
        })
    }

    private fun createServerError(
        response: Response<EventsBatchResponse>
    ): IllegalStateException {
        return IllegalStateException(
            "Failed to send events. HTTP ${response.code()}"
        )
    }
}