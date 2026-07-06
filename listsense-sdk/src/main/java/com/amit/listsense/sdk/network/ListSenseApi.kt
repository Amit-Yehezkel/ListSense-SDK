package com.amit.listsense.sdk.network

import com.amit.listsense.sdk.network.models.EventsBatchRequest
import com.amit.listsense.sdk.network.models.EventsBatchResponse
import com.amit.listsense.sdk.network.models.RemoteRulesResponse
import com.amit.listsense.sdk.network.models.SdkSettingsResponse
import retrofit2.Call
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Query

internal interface ListSenseApi {

    @POST("events/batch")
    fun sendEventsBatch(
        @Body request: EventsBatchRequest
    ): Call<EventsBatchResponse>

    @GET("settings")
    fun getSettings(
        @Query("apiKey") apiKey: String
    ): Call<SdkSettingsResponse>

    @GET("rules")
    fun getRules(
        @Query("apiKey") apiKey: String
    ): Call<RemoteRulesResponse>
}