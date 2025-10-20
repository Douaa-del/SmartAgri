const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Field = require('./models/Field');
const Sensor = require('./models/Sensor');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connecté');

    // --- Supprimer les anciennes données ---
    await User.deleteMany();
    await Field.deleteMany();
    await Sensor.deleteMany();

    // --- Créer un utilisateur ---
    const passwordHash = await bcrypt.hash('password123', 10);
    const user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: passwordHash
    });

    // --- Créer des champs ---
    const field1 = await Field.create({
      user: user._id,
      name: 'Champ A',
      crop: 'Tomates',
      location: '36.0,9.0'
    });

    const field2 = await Field.create({
      user: user._id,
      name: 'Champ B',
      crop: 'Laitue',
      location: '36.1,9.1'
    });

    // --- Créer des capteurs ---
    await Sensor.create([
      {
        field: field1._id,
        name: 'Température',
        type: '°C',
        value: 25,
        history: [
          { timestamp: new Date(Date.now() - 60000 * 5), value: 24 },
          { timestamp: new Date(Date.now() - 60000 * 4), value: 25 },
          { timestamp: new Date(Date.now() - 60000 * 3), value: 25 },
          { timestamp: new Date(Date.now() - 60000 * 2), value: 26 },
        ]
      },
      {
        field: field1._id,
        name: 'Humidité',
        type: '%',
        value: 60,
        history: [
          { timestamp: new Date(Date.now() - 60000 * 5), value: 58 },
          { timestamp: new Date(Date.now() - 60000 * 4), value: 59 },
          { timestamp: new Date(Date.now() - 60000 * 3), value: 60 },
          { timestamp: new Date(Date.now() - 60000 * 2), value: 61 },
        ]
      },
      {
        field: field2._id,
        name: 'Température',
        type: '°C',
        value: 23,
        history: [
          { timestamp: new Date(Date.now() - 60000 * 5), value: 22 },
          { timestamp: new Date(Date.now() - 60000 * 4), value: 23 },
          { timestamp: new Date(Date.now() - 60000 * 3), value: 23 },
          { timestamp: new Date(Date.now() - 60000 * 2), value: 24 },
        ]
      }
    ]);

    console.log('Données de test insérées avec succès !');
    process.exit();

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();
