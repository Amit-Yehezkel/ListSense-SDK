package com.amit.listsense.sdk.settings

import com.amit.listsense.sdk.models.ListSenseSettings

internal class SettingsManager {

    private var currentSettings: ListSenseSettings = ListSenseSettings()

    @Synchronized
    fun updateSettings(newSettings: ListSenseSettings) {
        currentSettings = normalizeSettings(newSettings)
    }

    @Synchronized
    fun getSettings(): ListSenseSettings {
        return currentSettings
    }

    private fun normalizeSettings(settings: ListSenseSettings): ListSenseSettings {
        val normalizedSkipThreshold = settings.skipThresholdMs.coerceAtLeast(
            MIN_SKIP_THRESHOLD_MS
        )

        val normalizedHighAttentionThreshold = settings.highAttentionThresholdMs.coerceAtLeast(
            normalizedSkipThreshold + 1L
        )

        return ListSenseSettings(
            highAttentionThresholdMs = normalizedHighAttentionThreshold,
            skipThresholdMs = normalizedSkipThreshold,
            minVisiblePercentage = settings.minVisiblePercentage.coerceIn(
                MIN_VISIBLE_PERCENTAGE,
                MAX_VISIBLE_PERCENTAGE
            ),
            visibilityCheckDelayMs = settings.visibilityCheckDelayMs.coerceIn(
                MIN_VISIBILITY_CHECK_DELAY_MS,
                MAX_VISIBILITY_CHECK_DELAY_MS
            )
        )
    }

    private companion object {
        private const val MIN_SKIP_THRESHOLD_MS = 0L

        private const val MIN_VISIBLE_PERCENTAGE = 1
        private const val MAX_VISIBLE_PERCENTAGE = 100

        private const val MIN_VISIBILITY_CHECK_DELAY_MS = 50L
        private const val MAX_VISIBILITY_CHECK_DELAY_MS = 1_000L
    }
}