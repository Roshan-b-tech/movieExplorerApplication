module.exports = {
  discover: {
    "dates": {
      "maximum": "2025-04-16",
      "minimum": "2025-03-05"
    },
    "page": 1,
    "results": [
      {
        "adult": false,
        "backdrop_path": "/2Nti3gYAX513wvhp8IiLL6ZDyOm.jpg",
        "genre_ids": [10751, 35, 12, 14],
        "id": 950387,
        "original_language": "en",
        "original_title": "A Minecraft Movie",
        "overview": "Four misfits find themselves struggling with ordinary problems when they are suddenly pulled through a mysterious portal into the Overworld: a bizarre, cubic wonderland that thrives on imagination. To get back home, they'll have to master this world while embarking on a magical quest with an unexpected, expert crafter, Steve.",
        "popularity": 824.7134,
        "poster_path": "/iPPTGh2OXuIv6d7cwuoPkw8govp.jpg",
        "release_date": "2025-03-31",
        "title": "A Minecraft Movie",
        "video": false,
        "vote_average": 6.1,
        "vote_count": 482
      },
      {
        "adult": false,
        "backdrop_path": "/op3qmNhvwEvyT7UFyPbIfQmKriB.jpg",
        "genre_ids": [14, 12, 28],
        "id": 324544,
        "original_language": "en",
        "original_title": "In the Lost Lands",
        "overview": "A queen sends the powerful and feared sorceress Gray Alys to the ghostly wilderness of the Lost Lands in search of a magical power, where the sorceress and her guide, the drifter Boyce must outwit and outfight man and demon.",
        "popularity": 873.5678,
        "poster_path": "/iHf6bXPghWB6gT8kFkL1zo00x6X.jpg",
        "release_date": "2025-02-27",
        "title": "In the Lost Lands",
        "video": false,
        "vote_average": 5.926,
        "vote_count": 101
      },
      {
        "adult": false,
        "backdrop_path": "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        "genre_ids": [28, 12, 878],
        "id": 299536,
        "original_language": "en",
        "original_title": "Avengers: Infinity War",
        "overview": "As the Avengers and their allies have continued to protect the world from threats too large for any one hero to handle, a new danger has emerged from the cosmic shadows: Thanos. A despot of intergalactic infamy, his goal is to collect all six Infinity Stones, artifacts of unimaginable power, and use them to inflict his twisted will on all of reality.",
        "popularity": 1234.567,
        "poster_path": "/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
        "release_date": "2018-04-25",
        "title": "Avengers: Infinity War",
        "video": false,
        "vote_average": 8.3,
        "vote_count": 28447
      },
      {
        "adult": false,
        "backdrop_path": "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
        "genre_ids": [12, 878, 28],
        "id": 299534,
        "original_language": "en",
        "original_title": "Avengers: Endgame",
        "overview": "After the devastating events of Avengers: Infinity War, the universe is in ruins due to the efforts of the Mad Titan, Thanos. With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos' actions and restore balance to the universe.",
        "popularity": 1456.789,
        "poster_path": "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
        "release_date": "2019-04-26",
        "title": "Avengers: Endgame",
        "video": false,
        "vote_average": 8.3,
        "vote_count": 23547
      },
      {
        "adult": false,
        "backdrop_path": "/9yBVqNruk6YfxthW7l2FqQMKmQZ.jpg",
        "genre_ids": [28, 12, 878],
        "id": 550,
        "original_language": "en",
        "original_title": "Fight Club",
        "overview": "A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy. Their concept catches on, with underground \"fight clubs\" forming in every town, until an eccentric gets in the way and ignites an out-of-control spiral toward oblivion.",
        "popularity": 987.654,
        "poster_path": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
        "release_date": "1999-10-15",
        "title": "Fight Club",
        "video": false,
        "vote_average": 8.8,
        "vote_count": 26747
      }
    ],
    "total_pages": 49754,
    "total_results": 995075
  },

  // Generate more fallback movies to meet the 500 requirement
  generateFallbackMovies: function (count = 500) {
    const movies = [];
    const titles = [
      "The Matrix", "Inception", "Interstellar", "The Dark Knight", "Pulp Fiction",
      "Forrest Gump", "The Shawshank Redemption", "The Godfather", "Titanic", "Avatar",
      "Jurassic Park", "Star Wars: A New Hope", "The Lord of the Rings", "Harry Potter",
      "Iron Man", "Black Panther", "Wonder Woman", "Spider-Man", "Batman Begins",
      "The Avengers", "Guardians of the Galaxy", "Thor", "Captain America", "Doctor Strange"
    ];

    const genres = [
      { id: 28, name: "Action" },
      { id: 12, name: "Adventure" },
      { id: 16, name: "Animation" },
      { id: 35, name: "Comedy" },
      { id: 80, name: "Crime" },
      { id: 99, name: "Documentary" },
      { id: 18, name: "Drama" },
      { id: 10751, name: "Family" },
      { id: 14, name: "Fantasy" },
      { id: 36, name: "History" },
      { id: 27, name: "Horror" },
      { id: 10402, name: "Music" },
      { id: 9648, name: "Mystery" },
      { id: 10749, name: "Romance" },
      { id: 878, name: "Science Fiction" },
      { id: 10770, name: "TV Movie" },
      { id: 53, name: "Thriller" },
      { id: 10752, name: "War" },
      { id: 37, name: "Western" }
    ];

    for (let i = 0; i < count; i++) {
      const movieId = 100000 + i;
      const title = titles[i % titles.length] + (i > titles.length ? ` ${Math.floor(i / titles.length) + 1}` : '');
      const genreCount = Math.floor(Math.random() * 3) + 1;
      const movieGenres = [];
      const genreIds = [];

      for (let j = 0; j < genreCount; j++) {
        const genre = genres[Math.floor(Math.random() * genres.length)];
        if (!genreIds.includes(genre.id)) {
          movieGenres.push(genre);
          genreIds.push(genre.id);
        }
      }

      movies.push({
        "adult": false,
        "backdrop_path": `/backdrop_${movieId}.jpg`,
        "genre_ids": genreIds,
        "id": movieId,
        "original_language": "en",
        "original_title": title,
        "overview": `This is a fallback movie description for ${title}. It's a compelling story that will keep you entertained.`,
        "popularity": Math.random() * 1000 + 100,
        "poster_path": `/poster_${movieId}.jpg`,
        "release_date": `${2010 + (i % 15)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        "title": title,
        "video": false,
        "vote_average": Math.random() * 4 + 4,
        "vote_count": Math.floor(Math.random() * 10000) + 100
      });
    }

    return movies;
  },

  movieDetails: [
    {
      "adult": false,
      "backdrop_path": "/2Nti3gYAX513wvhp8IiLL6ZDyOm.jpg",
      "belongs_to_collection": {
        "id": 1461530,
        "name": "The Minecraft Movie Collection",
        "poster_path": "/8jMQ2sVZ1RRiYSpcb7Yommo7V4r.jpg",
        "backdrop_path": "/48TbIdb60bjLvVhj6W71YNvDM2p.jpg"
      },
      "budget": 150000000,
      "genres": [
        { "id": 10751, "name": "Family" },
        { "id": 35, "name": "Comedy" },
        { "id": 12, "name": "Adventure" },
        { "id": 14, "name": "Fantasy" }
      ],
      "homepage": "https://www.minecraft-movie.com",
      "id": 950387,
      "imdb_id": "tt3566834",
      "origin_country": ["US"],
      "original_language": "en",
      "original_title": "A Minecraft Movie",
      "overview": "Four misfits find themselves struggling with ordinary problems when they are suddenly pulled through a mysterious portal into the Overworld: a bizarre, cubic wonderland that thrives on imagination. To get back home, they'll have to master this world while embarking on a magical quest with an unexpected, expert crafter, Steve.",
      "popularity": 699.0444,
      "poster_path": "/yFHHfHcUgGAxziP1C3lLt0q2T4s.jpg",
      "production_companies": [
        {
          "id": 174,
          "logo_path": "/zhD3hhtKB5qyv7ZeL4uLpNxgMVU.png",
          "name": "Warner Bros. Pictures",
          "origin_country": "US"
        }
      ],
      "production_countries": [
        { "iso_3166_1": "US", "name": "United States of America" }
      ],
      "release_date": "2025-03-31",
      "revenue": 552664857,
      "runtime": 101,
      "spoken_languages": [
        { "english_name": "English", "iso_639_1": "en", "name": "English" }
      ],
      "status": "Released",
      "tagline": "Be there and be square.",
      "title": "A Minecraft Movie",
      "video": false,
      "vote_average": 6.08,
      "vote_count": 528
    },
    {
      "adult": false,
      "backdrop_path": "/op3qmNhvwEvyT7UFyPbIfQmKriB.jpg",
      "belongs_to_collection": null,
      "budget": 55000000,
      "genres": [
        { "id": 14, "name": "Fantasy" },
        { "id": 12, "name": "Adventure" },
        { "id": 28, "name": "Action" }
      ],
      "homepage": "https://inthelostlands.com",
      "id": 324544,
      "imdb_id": "tt4419684",
      "origin_country": ["DE", "CH"],
      "original_language": "en",
      "original_title": "In the Lost Lands",
      "overview": "A queen sends the powerful and feared sorceress Gray Alys to the ghostly wilderness of the Lost Lands in search of a magical power, where the sorceress and her guide, the drifter Boyce must outwit and outfight man and demon.",
      "popularity": 789.8905,
      "poster_path": "/iHf6bXPghWB6gT8kFkL1zo00x6X.jpg",
      "production_companies": [
        {
          "id": 47,
          "logo_path": "/i7Z9ot2o3N5Sa3HrF09kniFs2y8.png",
          "name": "Constantin Film",
          "origin_country": "DE"
        }
      ],
      "production_countries": [
        { "iso_3166_1": "DE", "name": "Germany" },
        { "iso_3166_1": "CH", "name": "Switzerland" }
      ],
      "release_date": "2025-02-27",
      "revenue": 4755330,
      "runtime": 102,
      "spoken_languages": [
        { "english_name": "German", "iso_639_1": "de", "name": "Deutsch" },
        { "english_name": "English", "iso_639_1": "en", "name": "English" }
      ],
      "status": "Released",
      "tagline": "She seeks the power to free her people.",
      "title": "In the Lost Lands",
      "video": false,
      "vote_average": 6.398,
      "vote_count": 157
    }
  ],

  credits: [
    {
      "id": 950387,
      "cast": [
        {
          "adult": false,
          "gender": 2,
          "id": 117642,
          "known_for_department": "Acting",
          "name": "Jason Momoa",
          "original_name": "Jason Momoa",
          "popularity": 18.2497,
          "profile_path": "/6dEFBpZH8C8OijsynkSajQT99Pb.jpg",
          "cast_id": 10,
          "character": "Garrett",
          "credit_id": "625db715d266a23317987f90",
          "order": 0
        },
        {
          "adult": false,
          "gender": 2,
          "id": 70851,
          "known_for_department": "Acting",
          "name": "Jack Black",
          "original_name": "Jack Black",
          "popularity": 12.3774,
          "profile_path": "/9QKdFKfc3Zi5XwnQHrFukFMpo5o.jpg",
          "cast_id": 26,
          "character": "Steve",
          "credit_id": "65945eb92f8d09093937e312",
          "order": 1
        }
      ]
    },
    {
      "id": 324544,
      "cast": [
        {
          "adult": false,
          "gender": 1,
          "id": 63,
          "known_for_department": "Acting",
          "name": "Milla Jovovich",
          "original_name": "Milla Jovovich",
          "popularity": 5.4055,
          "profile_path": "/usWnHCzbADijULREZYSJ0qfM00y.jpg",
          "cast_id": 9,
          "character": "Gray Alys",
          "credit_id": "6037edb8b76cbb0040cc79e9",
          "order": 0
        },
        {
          "adult": false,
          "gender": 2,
          "id": 543530,
          "known_for_department": "Acting",
          "name": "Dave Bautista",
          "original_name": "Dave Bautista",
          "popularity": 4.0669,
          "profile_path": "/snk6JiXOOoRjPtHU5VMoy6qbd32.jpg",
          "cast_id": 10,
          "character": "Boyce",
          "credit_id": "6037edc787a27a003d149e78",
          "order": 1
        }
      ]
    }
  ],

  // Generate fallback credits for movies
  generateFallbackCredits: function (movieId) {
    const castMembers = [
      { id: 1, name: "Tom Hanks", gender: 2, popularity: 15.5 },
      { id: 2, name: "Meryl Streep", gender: 1, popularity: 12.3 },
      { id: 3, name: "Leonardo DiCaprio", gender: 2, popularity: 18.7 },
      { id: 4, name: "Scarlett Johansson", gender: 1, popularity: 16.2 },
      { id: 5, name: "Brad Pitt", gender: 2, popularity: 14.8 },
      { id: 6, name: "Angelina Jolie", gender: 1, popularity: 13.9 },
      { id: 7, name: "Johnny Depp", gender: 2, popularity: 11.4 },
      { id: 8, name: "Emma Watson", gender: 1, popularity: 17.1 },
      { id: 9, name: "Robert Downey Jr.", gender: 2, popularity: 19.2 },
      { id: 10, name: "Jennifer Lawrence", gender: 1, popularity: 15.8 }
    ];

    const characters = [
      "Protagonist", "Antagonist", "Supporting Character", "Love Interest",
      "Mentor", "Sidekick", "Villain", "Hero", "Comic Relief", "Damsel in Distress"
    ];

    const cast = [];
    const castCount = Math.floor(Math.random() * 5) + 3; // 3-7 cast members

    for (let i = 0; i < castCount; i++) {
      const member = castMembers[Math.floor(Math.random() * castMembers.length)];
      const character = characters[Math.floor(Math.random() * characters.length)];

      cast.push({
        "adult": false,
        "gender": member.gender,
        "id": member.id + (movieId * 100) + i, // Unique ID
        "known_for_department": "Acting",
        "name": member.name,
        "original_name": member.name,
        "popularity": member.popularity + Math.random() * 5,
        "profile_path": `/profile_${member.id}.jpg`,
        "cast_id": i + 1,
        "character": character,
        "credit_id": `credit_${movieId}_${i}`,
        "order": i
      });
    }

    return {
      "id": movieId,
      "cast": cast
    };
  }
};