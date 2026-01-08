require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');

const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: true });

const OMDB_BASE_URL = 'https://www.omdbapi.com/';

async function getMovieInfo(query) {
  const params = {
    apikey: process.env.OMDB_API_KEY,
    t: query,        // exact-title search
  //  type: 'movie',   // you can remove or change to support series
  };

  const res = await axios.get(OMDB_BASE_URL, { params });
  const data = res.data;

  if (data.Response === 'False') {
    return null;
  }

  return {
    title: data.Title,
    year: data.Year,
    type: data.Type,
    imdbRating: data.imdbRating,
    imdbID: data.imdbID,
  };
}

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const text = `Hi ${msg.from.first_name || ''}!
Send me a movie or series name and I’ll reply with its IMDb rating.

Example:
The Dark Knight
Breaking Bad`;
  bot.sendMessage(chatId, text);
});

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();

  // Ignore /start (already handled)
  if (!text || text.startsWith('/')) return;

  try {
    await bot.sendChatAction(chatId, 'typing');

    const info = await getMovieInfo(text);

    if (!info || !info.imdbRating || info.imdbRating === 'N/A') {
      await bot.sendMessage(
        chatId,
        `Could not find an IMDb rating for "${text}". Try a different or more specific title.`
      );
      return;
    }

    const imdbUrl = `https://www.imdb.com/title/${info.imdbID}/`;

    const reply =
      `Title: ${info.title}\n` +
      `Year: ${info.year}\n` +
      `Type: ${info.type}\n` +
      `IMDb Rating: ${info.imdbRating}/10\n` +
      `IMDb Link: ${imdbUrl}`;

    await bot.sendMessage(chatId, reply);
  } catch (err) {
    console.error(err);
    await bot.sendMessage(chatId, 'There was an error fetching the rating. Please try again later.');
  }
});

