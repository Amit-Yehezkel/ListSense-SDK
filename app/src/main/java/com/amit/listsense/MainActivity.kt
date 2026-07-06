package com.amit.listsense

import android.os.Bundle
import android.util.Log
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.amit.listsense.sdk.ListSense
import com.amit.listsense.sdk.models.ListSenseItem

class MainActivity : AppCompatActivity() {

    private lateinit var feedRecyclerView: RecyclerView

    private var visibleItems: List<FeedItemUiModel> = emptyList()
    private var feedConfigured: Boolean = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enableEdgeToEdge()
        setContentView(R.layout.activity_main)

        feedRecyclerView = findViewById(R.id.feedRecyclerView)

        setupWindowInsets()
        waitForListSense()
    }

    override fun onStop() {
        super.onStop()

        ListSense.flushEvents()
    }

    private fun waitForListSense() {
        ListSense.onReady {
            runOnUiThread {
                if (feedConfigured) {
                    return@runOnUiThread
                }

                feedConfigured = true

                setupFeed()
                attachListSenseToFeed()
            }
        }
    }

    private fun setupWindowInsets() {
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { view, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())

            view.setPadding(
                systemBars.left,
                systemBars.top,
                systemBars.right,
                systemBars.bottom
            )

            insets
        }
    }

    private fun setupFeed() {
        val allPosts = DemoPostsProvider.createDemoPosts()

        visibleItems = allPosts.mapIndexedNotNull { index, post ->
            val result = ListSense.checkItemContent(
                itemId = post.id,
                contentText = post.contentText,
                listId = LIST_ID,
                itemType = post.itemType,
                position = index
            )

            if (!result.allowed) {
                Log.d(
                    TAG,
                    "Post hidden by ListSense | itemId=${post.id} | matchedWords=${result.matchedWords} | action=${result.action}"
                )

                null
            } else {
                FeedItemUiModel(
                    post = post,
                    contentAction = result.action,
                    matchedWords = result.matchedWords
                )
            }
        }

        val adapter = FeedAdapter(
            items = visibleItems,
            onLikeClicked = { post ->
                ListSense.trackItemAction(
                    itemId = post.id,
                    action = "like",
                    listId = LIST_ID
                )
            },
            onViewClicked = { post ->
                ListSense.trackItemAction(
                    itemId = post.id,
                    action = "view",
                    listId = LIST_ID
                )
            }
        )

        feedRecyclerView.layoutManager = LinearLayoutManager(this)
        feedRecyclerView.adapter = adapter
    }

    private fun attachListSenseToFeed() {
        ListSense.attachToRecyclerView(
            recyclerView = feedRecyclerView,
            listId = LIST_ID,
            itemProvider = { position ->
                visibleItems.getOrNull(position)?.post?.let { post ->
                    ListSenseItem(
                        itemId = post.id,
                        itemType = post.itemType,
                        contentText = post.contentText,
                        position = position
                    )
                }
            }
        )
    }

    companion object {
        private const val TAG = "ListSenseDemo"
        private const val LIST_ID = "travel_demo_feed"
    }
}