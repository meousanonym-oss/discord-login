// server.js
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const DiscordStrategy = require('passport-discord').Strategy;
require('dotenv').config();

const app = express();

// --- Session Setup ---
app.use(session({
  secret: 'random_secret_key', // replace with something secure in production
  resave: false,
  saveUninitialized: false
}));

// --- Passport Setup ---
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(new DiscordStrategy({
  clientID: process.env.DISCORD_CLIENT_ID,
  clientSecret: process.env.DISCORD_CLIENT_SECRET,
  callbackURL: `${process.env.BASE_URL}/auth/discord/callback`,
  scope: ['identify', 'email']
}, (accessToken, refreshToken, profile, done) => {
  return done(null, profile);
}));

app.use(passport.initialize());
app.use(passport.session());

// --- Routes ---

// Home route
app.get('/', (req, res) => {
  if (req.isAuthenticated()) {
    res.send(`
      <h1>Hello ${req.user.username}!</h1>
      <img src="https://cdn.discordapp.com/avatars/${req.user.id}/${req.user.avatar}.png" width="100"/>
      <br/>
      <a href="/logout">Logout</a>
    `);
  } else {
    res.send('<a href="/auth/discord">Login with Discord</a>');
  }
});

// Login route
app.get('/auth/discord', passport.authenticate('discord'));

// Discord OAuth2 callback
app.get('/auth/discord/callback',
  passport.authenticate('discord', { failureRedirect: '/' }),
  (req, res) => {
    res.redirect('/');
  }
);

// Logout route
app.get('/logout', (req, res) => {
  req.logout(() => {
    res.redirect('/');
  });
});

// --- Start Server ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${process.env.BASE_URL}`));