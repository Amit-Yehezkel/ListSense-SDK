package com.amit.listsense

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.amit.listsense.sdk.rules.ContentRuleAction

class FeedAdapter(
    private val items: List<FeedItemUiModel>,
    private val onLikeClicked: (Post) -> Unit,
    private val onViewClicked: (Post) -> Unit = {}
) : RecyclerView.Adapter<FeedAdapter.PostViewHolder>() {

    private val likedItemIds = mutableSetOf<String>()

    class PostViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        val postImageView: ImageView = itemView.findViewById(R.id.postImageView)
        val badgeTextView: TextView = itemView.findViewById(R.id.badgeTextView)
        val likeButton: TextView = itemView.findViewById(R.id.likeButton)
        val postTitleTextView: TextView = itemView.findViewById(R.id.postTitleTextView)
        val postMetaTextView: TextView = itemView.findViewById(R.id.postMetaTextView)
        val postTextView: TextView = itemView.findViewById(R.id.postTextView)
        val contentStatusTextView: TextView = itemView.findViewById(R.id.contentStatusTextView)
        val itemTypeTextView: TextView = itemView.findViewById(R.id.itemTypeTextView)
        val viewButton: TextView = itemView.findViewById(R.id.viewButton)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): PostViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_post, parent, false)

        return PostViewHolder(view)
    }

    override fun onBindViewHolder(holder: PostViewHolder, position: Int) {
        val item = items[position]
        val post = item.post

        holder.postImageView.setImageResource(post.imageResId)
        holder.badgeTextView.text = post.badge
        holder.postTitleTextView.text = post.title
        holder.postMetaTextView.text = post.meta
        holder.postTextView.text = post.caption
        holder.itemTypeTextView.text = "${post.id} • ${post.itemType.uppercase()}"

        bindLikeButton(
            holder = holder,
            post = post
        )

        bindContentStatus(
            holder = holder,
            item = item
        )

        holder.viewButton.setOnClickListener {
            Toast.makeText(
                holder.itemView.context,
                "Opened ${post.title}",
                Toast.LENGTH_SHORT
            ).show()

            onViewClicked(post)
        }
    }

    override fun getItemCount(): Int {
        return items.size
    }

    private fun bindLikeButton(
        holder: PostViewHolder,
        post: Post
    ) {
        val isLiked = likedItemIds.contains(post.id)

        holder.likeButton.text = if (isLiked) {
            "♥"
        } else {
            "♡"
        }

        holder.likeButton.setOnClickListener {
            val currentlyLiked = likedItemIds.contains(post.id)

            if (currentlyLiked) {
                likedItemIds.remove(post.id)
                holder.likeButton.text = "♡"

                Toast.makeText(
                    holder.itemView.context,
                    "Removed like from ${post.title}",
                    Toast.LENGTH_SHORT
                ).show()
            } else {
                likedItemIds.add(post.id)
                holder.likeButton.text = "♥"

                Toast.makeText(
                    holder.itemView.context,
                    "Liked ${post.title}",
                    Toast.LENGTH_SHORT
                ).show()

                onLikeClicked(post)
            }
        }
    }

    private fun bindContentStatus(
        holder: PostViewHolder,
        item: FeedItemUiModel
    ) {
        val matchedWordsText = item.matchedWords.joinToString(", ")

        when (item.contentAction) {
            ContentRuleAction.WARNING -> {
                holder.contentStatusTextView.visibility = View.VISIBLE
                holder.contentStatusTextView.setBackgroundResource(R.drawable.bg_warning_box)
                holder.contentStatusTextView.setTextColor(
                    ContextCompat.getColor(
                        holder.itemView.context,
                        R.color.demo_warning_orange
                    )
                )
                holder.contentStatusTextView.text =
                    "Content warning: matched remote rule for $matchedWordsText"
            }

            ContentRuleAction.MARK_ONLY -> {
                holder.contentStatusTextView.visibility = View.VISIBLE
                holder.contentStatusTextView.setBackgroundResource(R.drawable.bg_marked_box)
                holder.contentStatusTextView.setTextColor(
                    ContextCompat.getColor(
                        holder.itemView.context,
                        R.color.demo_mark_blue
                    )
                )
                holder.contentStatusTextView.text =
                    "Marked by remote rule: $matchedWordsText"
            }

            else -> {
                holder.contentStatusTextView.visibility = View.GONE
                holder.contentStatusTextView.text = ""
            }
        }
    }
}