package com.amit.listsense.sdk.network.models

import com.amit.listsense.sdk.models.ListSenseSettings

internal data class SdkSettingsResponse(
    val highAttentionThresholdMs: Long? = null,
    val skipThresholdMs: Long? = null,
    val minVisiblePercentage: Int? = null,
    val visibilityCheckDelayMs: Long? = null
) {
    fun toListSenseSettings(): ListSenseSettings {
        val defaultSettings = ListSenseSettings()

        return ListSenseSettings(
            highAttentionThresholdMs = highAttentionThresholdMs
                ?.takeIf { it > 0L }
                ?: defaultSettings.highAttentionThresholdMs,

            skipThresholdMs = skipThresholdMs
                ?.takeIf { it >= 0L }
                ?: defaultSettings.skipThresholdMs,

            minVisiblePercentage = minVisiblePercentage
                ?.takeIf { it in 1..100 }
                ?: defaultSettings.minVisiblePercentage,

            visibilityCheckDelayMs = visibilityCheckDelayMs
                ?.takeIf { it in 50L..1_000L }
                ?: defaultSettings.visibilityCheckDelayMs
        )
    }
}