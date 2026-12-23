"""Editable settings for the bookmarks website.

CATEGORIES lists the folders shown on the site, in order.
Each category has:
  name      - folder name on the site
  about     - one short line shown on the card and on the folder page
  suggested - extra similar sites added to the category (marked "Suggested")

To add or change a suggested site: edit its list, then run:  python build.py
"""

CATEGORIES = [
    {
        "name": "AI Chat & Assistants",
        "about": "Chatbots and AI helpers for questions, writing and research.",
        "suggested": [
            ("Perplexity", "https://www.perplexity.ai/"),
            ("Microsoft Copilot", "https://copilot.microsoft.com/"),
            ("Grok", "https://grok.com/"),
            ("Le Chat (Mistral)", "https://chat.mistral.ai/"),
            ("Poe", "https://poe.com/"),
            ("Kimi", "https://www.kimi.com/"),
        ],
    },
    {
        "name": "AI Image, Video & Audio",
        "about": "Make images, videos, music and voices with AI.",
        "suggested": [
            ("Midjourney", "https://www.midjourney.com/"),
            ("Leonardo AI", "https://leonardo.ai/"),
            ("Runway", "https://runwayml.com/"),
            ("Krea", "https://www.krea.ai/"),
            ("Luma Dream Machine", "https://lumalabs.ai/dream-machine"),
            ("Pika", "https://pika.art/"),
            ("ElevenLabs", "https://elevenlabs.io/"),
            ("Suno", "https://suno.com/"),
        ],
    },
    {
        "name": "AI Coding & App Builders",
        "about": "Build apps and websites with AI help.",
        "suggested": [
            ("Cursor", "https://cursor.com/"),
            ("Windsurf", "https://windsurf.com/"),
            ("Replit", "https://replit.com/"),
            ("Bolt", "https://bolt.new/"),
            ("v0", "https://v0.app/"),
            ("GitHub Copilot", "https://github.com/features/copilot"),
        ],
    },
    {
        "name": "AI Models, APIs & Agents",
        "about": "Model routers, API keys, free model access and agent tools.",
        "suggested": [
            ("Replicate", "https://replicate.com/"),
            ("Groq", "https://groq.com/"),
            ("Together AI", "https://www.together.ai/"),
            ("Ollama", "https://ollama.com/"),
            ("LM Studio", "https://lmstudio.ai/"),
            ("Fireworks AI", "https://fireworks.ai/"),
        ],
    },
    {
        "name": "Design Inspiration & UI",
        "about": "Website, landing page and UI galleries for ideas.",
        "suggested": [
            ("Dribbble", "https://dribbble.com/"),
            ("Behance", "https://www.behance.net/"),
            ("Mobbin", "https://mobbin.com/"),
            ("Godly", "https://godly.website/"),
            ("Muzli", "https://muz.li/"),
            ("SiteInspire", "https://www.siteinspire.com/"),
        ],
    },
    {
        "name": "Colors, Fonts & Branding",
        "about": "Palettes, fonts, gradients and brand tools.",
        "suggested": [
            ("Google Fonts", "https://fonts.google.com/"),
            ("Fontshare", "https://www.fontshare.com/"),
            ("Font Squirrel", "https://www.fontsquirrel.com/"),
            ("Realtime Colors", "https://www.realtimecolors.com/"),
            ("Color Hunt", "https://colorhunt.co/"),
            ("Brandfetch", "https://brandfetch.com/"),
        ],
    },
    {
        "name": "Design Assets, Mockups & Stock",
        "about": "Mockups, textures, icons and stock media.",
        "suggested": [
            ("Unsplash", "https://unsplash.com/"),
            ("Pexels", "https://www.pexels.com/"),
            ("Pixabay", "https://pixabay.com/"),
            ("Mockup World", "https://www.mockupworld.co/"),
            ("LottieFiles", "https://lottiefiles.com/"),
            ("SVG Repo", "https://www.svgrepo.com/"),
        ],
    },
    {
        "name": "Video Editing & Motion",
        "about": "Editors, After Effects and Premiere templates, plugins and presets.",
        "suggested": [
            ("Mixkit", "https://mixkit.co/"),
            ("Coverr", "https://coverr.co/"),
            ("Videvo", "https://www.videvo.net/"),
            ("Motionographer", "https://motionographer.com/"),
            ("School of Motion", "https://www.schoolofmotion.com/"),
        ],
    },
    {
        "name": "Coding & Web Development",
        "about": "Docs, practice, GitHub repos and hosting.",
        "suggested": [
            ("MDN Web Docs", "https://developer.mozilla.org/"),
            ("freeCodeCamp", "https://www.freecodecamp.org/"),
            ("Stack Overflow", "https://stackoverflow.com/"),
            ("LeetCode", "https://leetcode.com/"),
            ("Vercel", "https://vercel.com/"),
            ("Tailwind CSS", "https://tailwindcss.com/"),
        ],
    },
    {
        "name": "Data Science, ML & Analytics",
        "about": "Python, SQL, notebooks, ML kits and data practice.",
        "suggested": [
            ("Google Colab", "https://colab.research.google.com/"),
            ("Towards Data Science", "https://towardsdatascience.com/"),
            ("scikit-learn", "https://scikit-learn.org/"),
            ("pandas", "https://pandas.pydata.org/"),
            ("SQLBolt", "https://sqlbolt.com/"),
        ],
    },
    {
        "name": "Courses & Learning",
        "about": "Course sites, free classes and study files.",
        "suggested": [
            ("Khan Academy", "https://www.khanacademy.org/"),
            ("edX", "https://www.edx.org/"),
            ("MIT OpenCourseWare", "https://ocw.mit.edu/"),
            ("CS50", "https://cs50.harvard.edu/x/"),
        ],
    },
    {
        "name": "Games & Game Assets",
        "about": "Games, 3D models, sprites and sound packs.",
        "suggested": [
            ("OpenGameArt", "https://opengameart.org/"),
            ("Mixamo", "https://www.mixamo.com/"),
            ("Sketchfab", "https://sketchfab.com/"),
            ("Godot Engine", "https://godotengine.org/"),
            ("Unity Asset Store", "https://assetstore.unity.com/"),
        ],
    },
    {
        "name": "Trading & Market Analysis",
        "about": "ICT, Wyckoff, Elliott wave and charting tools.",
        "suggested": [
            ("Investopedia", "https://www.investopedia.com/"),
            ("BabyPips", "https://www.babypips.com/"),
            ("Yahoo Finance", "https://finance.yahoo.com/"),
            ("FXStreet", "https://www.fxstreet.com/"),
            ("Barchart", "https://www.barchart.com/"),
        ],
    },
    {
        "name": "Crypto & Airdrops",
        "about": "Airdrop campaigns, quests and token links.",
        "suggested": [
            ("CoinMarketCap", "https://coinmarketcap.com/"),
            ("CoinGecko", "https://www.coingecko.com/"),
            ("DefiLlama", "https://defillama.com/"),
            ("Airdrops.io", "https://airdrops.io/"),
        ],
    },
    {
        "name": "Jobs, Career & Resume",
        "about": "Job boards, internships, resumes and scholarships.",
        "suggested": [
            ("Glassdoor", "https://www.glassdoor.com/"),
            ("Wellfound", "https://wellfound.com/"),
            ("Rozee.pk", "https://www.rozee.pk/"),
            ("LinkedIn Jobs", "https://www.linkedin.com/jobs/"),
            ("Zety", "https://zety.com/"),
        ],
    },
    {
        "name": "Startup & Business",
        "about": "Indie hacking, buying and selling sites, domains and product ideas.",
        "suggested": [
            ("Y Combinator", "https://www.ycombinator.com/"),
            ("Starter Story", "https://www.starterstory.com/"),
            ("Gumroad", "https://gumroad.com/"),
            ("Stripe", "https://stripe.com/"),
            ("r/SideProject", "https://www.reddit.com/r/SideProject/"),
        ],
    },
    {
        "name": "Productivity & Online Tools",
        "about": "Everyday tools: notes, boards, files, downloads and editing helpers.",
        "suggested": [
            ("Trello", "https://trello.com/"),
            ("Canva", "https://www.canva.com/"),
            ("Google Drive", "https://drive.google.com/"),
            ("Remove.bg", "https://www.remove.bg/"),
            ("TinyPNG", "https://tinypng.com/"),
            ("Smallpdf", "https://smallpdf.com/"),
        ],
    },
    {
        "name": "Social, Media & Downloads",
        "about": "Social apps, movies, ebooks, music and wallpapers.",
        "suggested": [
            ("Reddit", "https://www.reddit.com/"),
            ("Spotify", "https://open.spotify.com/"),
            ("IMDb", "https://www.imdb.com/"),
            ("TikTok", "https://www.tiktok.com/"),
            ("Instagram", "https://www.instagram.com/"),
        ],
    },
    {
        "name": "Misc & Personal",
        "about": "Personal pages and links that do not fit another group.",
        "suggested": [],
    },
]
