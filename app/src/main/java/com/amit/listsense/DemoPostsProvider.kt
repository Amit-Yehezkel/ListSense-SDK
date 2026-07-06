package com.amit.listsense

object DemoPostsProvider {

    fun createDemoPosts(): List<Post> {
        return listOf(
            Post(
                id = "post_1",
                itemType = "travel",
                imageResId = R.drawable.demo_travel_flight,
                title = "Morning Flight",
                caption = "A quiet airport moment before a new trip begins.",
                badge = "Travel",
                meta = "2 min read",
                contentText = "Morning flight travel photo with calm airport atmosphere."
            ),
            Post(
                id = "post_2",
                itemType = "travel",
                imageResId = R.drawable.demo_travel_passports,
                title = "Ready to Explore",
                caption = "Passports, plans, and a weekend full of new places.",
                badge = "Explore",
                meta = "Travel guide",
                contentText = "Travel passports and trip planning inspiration."
            ),
            Post(
                id = "post_3",
                itemType = "food",
                imageResId = R.drawable.demo_food_table,
                title = "Dinner Table",
                caption = "A warm food table moment with friends and shared dishes.",
                badge = "Food",
                meta = "Popular",
                contentText = "Food table lifestyle post with dinner and friends."
            ),
            Post(
                id = "post_4",
                itemType = "event",
                imageResId = R.drawable.demo_party_sparklers,
                title = "Golden Hour Party",
                caption = "Lights, sparklers, and a soft evening celebration.",
                badge = "Weekend",
                meta = "Trending",
                contentText = "Weekend party post with sparklers and celebration."
            ),
            Post(
                id = "post_5",
                itemType = "travel",
                imageResId = R.drawable.demo_beach_reading,
                title = "Limited Travel Offer",
                caption = "A beach reading break with a calm holiday mood.",
                badge = "Travel",
                meta = "Offer",
                contentText = "This post contains spam and should be hidden by content filtering."
            ),
            Post(
                id = "post_6",
                itemType = "lifestyle",
                imageResId = R.drawable.demo_photo_moment,
                title = "Photo Moment",
                caption = "Capturing a small moment that feels like a memory.",
                badge = "Lifestyle",
                meta = "New",
                contentText = "Lifestyle photo moment with a camera and personal memory."
            ),
            Post(
                id = "post_7",
                itemType = "pet",
                imageResId = R.drawable.demo_dog_road,
                title = "Road Trip Buddy",
                caption = "A calm road trip with the best four-legged passenger.",
                badge = "Pets",
                meta = "Recommended",
                contentText = "Dog road trip lifestyle photo with travel feeling."
            ),
            Post(
                id = "post_8",
                itemType = "pet",
                imageResId = R.drawable.demo_dog_pool,
                title = "Pool Day",
                caption = "A sunny day, a pool, and a very relaxed dog.",
                badge = "Summer",
                meta = "Popular",
                contentText = "Dog pool summer lifestyle content."
            ),
            Post(
                id = "post_9",
                itemType = "study",
                imageResId = R.drawable.demo_study_session,
                title = "Study Session",
                caption = "A focused study setup with notes, laptop, and coffee.",
                badge = "Study",
                meta = "Productivity",
                contentText = "Study session with laptop notes and productivity setup."
            ),
            Post(
                id = "post_10",
                itemType = "travel",
                imageResId = R.drawable.demo_coast_wine,
                title = "Coastal Travel Tip",
                caption = "A calm evening recommendation from a coastal travel guide.",
                badge = "Travel",
                meta = "Guide",
                contentText = "This post contains fake information and should show a warning event."
            ),
            Post(
                id = "post_11",
                itemType = "travel",
                imageResId = R.drawable.demo_travel_flight,
                title = "Window Seat",
                caption = "A peaceful view before takeoff and a full day of plans.",
                badge = "Travel",
                meta = "Featured",
                contentText = "Window seat flight travel post."
            ),
            Post(
                id = "post_12",
                itemType = "food",
                imageResId = R.drawable.demo_food_table,
                title = "Weekend Brunch",
                caption = "Colorful plates, fresh drinks, and a slow weekend morning.",
                badge = "Food",
                meta = "Saved often",
                contentText = "Weekend brunch food table with lifestyle content."
            ),
            Post(
                id = "post_13",
                itemType = "lifestyle",
                imageResId = R.drawable.demo_beach_reading,
                title = "Beach Reading",
                caption = "A quiet beach break with a book and soft sunlight.",
                badge = "Relax",
                meta = "Calm",
                contentText = "Beach reading lifestyle content with book and sea."
            ),
            Post(
                id = "post_14",
                itemType = "event",
                imageResId = R.drawable.demo_party_sparklers,
                title = "Night Celebration",
                caption = "A small celebration with warm lights and happy energy.",
                badge = "Event",
                meta = "Live",
                contentText = "Night celebration with sparklers and friends."
            ),
            Post(
                id = "post_15",
                itemType = "travel",
                imageResId = R.drawable.demo_travel_passports,
                title = "Booking Reminder",
                caption = "A travel planning reminder before the next weekend trip.",
                badge = "Travel",
                meta = "Planning",
                contentText = "This post contains scam text and should only be marked."
            ),
            Post(
                id = "post_16",
                itemType = "pet",
                imageResId = R.drawable.demo_dog_road,
                title = "Small Adventure",
                caption = "Simple roads, good weather, and a loyal travel buddy.",
                badge = "Pets",
                meta = "New",
                contentText = "Pet travel content with dog and road."
            ),
            Post(
                id = "post_17",
                itemType = "study",
                imageResId = R.drawable.demo_study_session,
                title = "Deep Work Mode",
                caption = "A clean workspace for learning, planning, and building.",
                badge = "Study",
                meta = "Focus",
                contentText = "Deep work study setup with laptop and notes."
            ),
            Post(
                id = "post_18",
                itemType = "travel",
                imageResId = R.drawable.demo_coast_wine,
                title = "Coastal Evening",
                caption = "A calm evening by the coast with a soft travel mood.",
                badge = "Coast",
                meta = "Recommended",
                contentText = "Coastal evening lifestyle travel content."
            ),
            Post(
                id = "post_19",
                itemType = "lifestyle",
                imageResId = R.drawable.demo_photo_moment,
                title = "Captured Memory",
                caption = "A personal photo moment from a simple everyday scene.",
                badge = "Lifestyle",
                meta = "Editor pick",
                contentText = "Captured memory lifestyle photo content."
            ),
            Post(
                id = "post_20",
                itemType = "pet",
                imageResId = R.drawable.demo_dog_pool,
                title = "Sunny Break",
                caption = "A bright afternoon break with poolside summer energy.",
                badge = "Summer",
                meta = "Popular",
                contentText = "Sunny poolside pet summer content."
            )
        )
    }
}