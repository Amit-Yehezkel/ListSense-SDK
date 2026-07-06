package com.amit.listsense.sdk.network

import com.amit.listsense.sdk.models.ListSenseSettings
import com.amit.listsense.sdk.network.models.RemoteRulesResponse
import com.amit.listsense.sdk.network.models.SdkSettingsResponse
import com.amit.listsense.sdk.rules.ContentRule
import com.amit.listsense.sdk.rules.ContentRuleAction
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.util.Locale

internal class RemoteConfigFetcher(
    private val api: ListSenseApi
) {

    fun fetchSettings(
        apiKey: String,
        onSuccess: (ListSenseSettings) -> Unit,
        onFailure: (Throwable) -> Unit
    ) {
        api.getSettings(apiKey).enqueue(object : Callback<SdkSettingsResponse> {

            override fun onResponse(
                call: Call<SdkSettingsResponse>,
                response: Response<SdkSettingsResponse>
            ) {
                if (!response.isSuccessful) {
                    onFailure(createServerError("settings", response.code()))
                    return
                }

                val settings = response.body()?.toListSenseSettings() ?: ListSenseSettings()

                onSuccess(settings)
            }

            override fun onFailure(
                call: Call<SdkSettingsResponse>,
                throwable: Throwable
            ) {
                onFailure(throwable)
            }
        })
    }

    fun fetchRules(
        apiKey: String,
        onSuccess: (List<ContentRule>) -> Unit,
        onFailure: (Throwable) -> Unit
    ) {
        api.getRules(apiKey).enqueue(object : Callback<RemoteRulesResponse> {

            override fun onResponse(
                call: Call<RemoteRulesResponse>,
                response: Response<RemoteRulesResponse>
            ) {
                if (!response.isSuccessful) {
                    onFailure(createServerError("rules", response.code()))
                    return
                }

                val rules = response.body()
                    ?.rules
                    .orEmpty()
                    .mapNotNull { remoteRule ->
                        val cleanedWord = remoteRule.word.trim()
                        val action = parseRuleAction(remoteRule.action)

                        if (cleanedWord.isEmpty() || action == null) {
                            null
                        } else {
                            ContentRule(
                                word = cleanedWord,
                                action = action,
                                isActive = remoteRule.isActive,
                                reason = cleanOptionalText(remoteRule.reason)
                            )
                        }
                    }

                onSuccess(rules)
            }

            override fun onFailure(
                call: Call<RemoteRulesResponse>,
                throwable: Throwable
            ) {
                onFailure(throwable)
            }
        })
    }

    private fun parseRuleAction(action: String): ContentRuleAction? {
        return try {
            ContentRuleAction.valueOf(
                action.trim().uppercase(Locale.US)
            )
        } catch (exception: IllegalArgumentException) {
            null
        }
    }

    private fun cleanOptionalText(value: String?): String? {
        val cleanedValue = value.orEmpty().trim()

        if (cleanedValue.isEmpty()) {
            return null
        }

        return cleanedValue
    }

    private fun createServerError(
        resourceName: String,
        statusCode: Int
    ): IllegalStateException {
        return IllegalStateException(
            "Failed to fetch remote $resourceName. HTTP $statusCode"
        )
    }
}