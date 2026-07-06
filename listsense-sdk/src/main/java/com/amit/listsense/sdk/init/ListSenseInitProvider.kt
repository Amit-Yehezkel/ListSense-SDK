package com.amit.listsense.sdk.init

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.pm.PackageManager
import android.database.Cursor
import android.net.Uri
import com.amit.listsense.sdk.ListSense

class ListSenseInitProvider : ContentProvider() {

    override fun onCreate(): Boolean {
        val appContext = context?.applicationContext ?: return false
        val metadata = getApplicationMetadata(appContext)

        val apiKey = metadata
            ?.getString(METADATA_API_KEY)
            ?.trim()

        val baseUrl = metadata
            ?.getString(METADATA_BASE_URL)
            ?.trim()
            ?.ifBlank { DEFAULT_BASE_URL }
            ?: DEFAULT_BASE_URL

        if (!apiKey.isNullOrBlank()) {
            // Automatically initializes the SDK from AndroidManifest metadata
            ListSense.init(
                context = appContext,
                apiKey = apiKey,
                baseUrl = baseUrl
            )
        }

        return true
    }

    override fun query(
        uri: Uri,
        projection: Array<out String>?,
        selection: String?,
        selectionArgs: Array<out String>?,
        sortOrder: String?
    ): Cursor? {
        return null
    }

    override fun getType(uri: Uri): String? {
        return null
    }

    override fun insert(
        uri: Uri,
        values: ContentValues?
    ): Uri? {
        return null
    }

    override fun delete(
        uri: Uri,
        selection: String?,
        selectionArgs: Array<out String>?
    ): Int {
        return 0
    }

    override fun update(
        uri: Uri,
        values: ContentValues?,
        selection: String?,
        selectionArgs: Array<out String>?
    ): Int {
        return 0
    }

    @Suppress("DEPRECATION")
    private fun getApplicationMetadata(context: Context) =
        context.packageManager
            .getApplicationInfo(context.packageName, PackageManager.GET_META_DATA)
            .metaData

    private companion object {
        private const val DEFAULT_BASE_URL = "http://10.0.2.2:8000/"

        private const val METADATA_API_KEY = "com.amit.listsense.API_KEY"
        private const val METADATA_BASE_URL = "com.amit.listsense.BASE_URL"
    }
}