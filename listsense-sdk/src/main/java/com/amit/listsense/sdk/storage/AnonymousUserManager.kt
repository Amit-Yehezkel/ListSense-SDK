package com.amit.listsense.sdk.storage

import android.content.Context
import java.util.UUID

internal object AnonymousUserManager {

    private const val PREFS_NAME = "listsense_preferences"
    private const val KEY_ANONYMOUS_USER_ID = "anonymous_user_id"

    fun getOrCreateAnonymousUserId(context: Context): String {
        val preferences = context.applicationContext.getSharedPreferences(
            PREFS_NAME,
            Context.MODE_PRIVATE
        )

        val existingId = preferences.getString(KEY_ANONYMOUS_USER_ID, null)

        if (!existingId.isNullOrBlank()) {
            return existingId
        }

        val newId = "anon_${UUID.randomUUID()}"

        preferences.edit()
            .putString(KEY_ANONYMOUS_USER_ID, newId)
            .apply()

        return newId
    }
}