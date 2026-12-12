import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../../databases/mongodb.js';
import User from '../../api/users/model.js';
import PointOfInterest from '../../api/pois/model.js';
import TourRoute from '../../api/tours/model.js';
import Incident from '../../api/incidents/model.js';
import Event from '../../api/events/model.js';
import { seedCoroMonuments } from './monument.seeder.js';

export async function runSeed() {
  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD || 'CoroPatrimonial2026!', 12);

  const users = [
    { name: 'Administrador IPC', email: 'admin@coro.local', role: 'admin', phone: '04121234567' },
    { name: 'Editor Patrimonial', email: 'editor@coro.local', role: 'editor', phone: '04141234567' },
    { name: 'Guía Turístico Coro', email: 'guide@coro.local', role: 'guide', phone: '04241234567' },
    { name: 'Ciudadano Visitante', email: 'citizen@coro.local', role: 'citizen', phone: '04161234567' }
  ];

  for (const user of users) {
    await User.updateOne(
      { email: user.email },
      { $setOnInsert: { ...user, passwordHash, status: true } },
      { upsert: true }
    );
  }
  console.log('[seed] usuarios listos');

  const monuments = await seedCoroMonuments();
  console.log(`[seed] ${monuments.length} monumentos de Coro listos`);

  const poisData = [
    {
      code: 'POI-001',
      name: 'Plaza Bolívar de Santa Ana de Coro',
      category: 'Plaza',
      description: 'Espacio público principal frente a la Catedral Basílica, punto de partida de los recorridos peatonales.',
      location: { lat: 11.4076, lng: -69.6758, address: 'Calle Falcón con Calle Zamora' },
      schedule: 'Abierto 24 horas',
      tags: ['plaza', 'centro-historico'],
      isFeatured: true,
      publicationStatus: 'published',
      status: true
    },
    {
      code: 'POI-002',
      name: 'Posada Casa Colonial La Teja',
      category: 'Posada',
      description: 'Alojamiento patrimonial restaurado en barro y teja criolla con patio interno.',
      location: { lat: 11.4058, lng: -69.6742, address: 'Calle Federación #42, Casco Histórico' },
      schedule: 'Lun-Dom 07:00 - 22:00',
      contactPhone: '04146801234',
      whatsappUrl: 'https://wa.me/584146801234',
      tags: ['posada', 'hospedaje', 'aliado'],
      isPartner: true,
      isFeatured: true,
      publicationStatus: 'published',
      status: true
    },
    {
      code: 'POI-003',
      name: 'Taller Artesanal Barro y Tapia',
      category: 'Artesania',
      description: 'Exhibición y venta de cerámica caquetía tradicional y piezas patrimoniales locales.',
      location: { lat: 11.4049, lng: -69.6739, address: 'Paseo Talavera, Zona Colonial' },
      schedule: 'Mar-Dom 09:00 - 18:00',
      contactPhone: '04126809876',
      whatsappUrl: 'https://wa.me/584126809876',
      tags: ['artesania', 'comercio'],
      isPartner: true,
      publicationStatus: 'published',
      status: true
    }
  ];

  for (const poi of poisData) {
    await PointOfInterest.updateOne(
      { code: poi.code },
      { $setOnInsert: poi },
      { upsert: true }
    );
  }
  const pois = await PointOfInterest.find({ status: true });
  console.log(`[seed] ${pois.length} puntos de interés listos`);

  if (await TourRoute.countDocuments({ status: true }) === 0 && monuments.length >= 3) {
    await TourRoute.create({
      code: 'TOUR-001',
      title: 'Ruta Fundacional de la Calle Zamora',
      description: 'Recorrido peatonal por las principales casonas coloniales, templos y plazas del Casco Histórico de Santa Ana de Coro.',
      theme: 'Colonial',
      difficulty: 'Facil',
      estimatedMinutes: 75,
      distanceMeters: 1350,
      monumentIds: monuments.map((m) => m._id),
      poiIds: pois.map((p) => p._id),
      waypoints: monuments.map((m, idx) => ({
        order: idx + 1,
        label: m.title,
        lat: m.location.lat,
        lng: m.location.lng,
        monumentId: m._id
      })),
      publicationStatus: 'published',
      status: true
    });
    console.log('[seed] recorrido turístico creado');
  }

  if (await Incident.countDocuments({ status: true }) === 0 && monuments[1]) {
    await Incident.create({
      monumentId: monuments[1]._id,
      reporterName: 'María Chirinos',
      reporterPhone: '04126543210',
      title: 'Filtración por lluvias en alero oeste',
      description: 'Se observa humedad acumulada y desprendimiento leve de friso en el muro oeste del Balcón de los Arcaya.',
      damageType: 'Filtracion',
      severity: 'Media',
      incidentStatus: 'En Inspección',
      gpsLocation: {
        lat: monuments[1].location.lat,
        lng: monuments[1].location.lng,
        address: monuments[1].location.address
      },
      status: true
    });
    console.log('[seed] incidencia de ejemplo creada');
  }

  if (await Event.countDocuments({ status: true }) === 0) {
    await Event.create({
      title: 'Recorrido Guiado Nocturno por la Zona Colonial',
      description: 'Caminata interpretativa con guía certificado por la Calle Zamora y la Plaza San Clemente.',
      startAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      venue: {
        name: 'Plaza Bolívar de Coro',
        address: 'Casco Histórico',
        city: 'Santa Ana de Coro',
        lat: 11.4076,
        lng: -69.6758
      },
      category: 'Recorrido Nocturno',
      guideName: 'Guía Turístico Coro',
      monumentIds: monuments.slice(0, 3).map((m) => m._id),
      capacity: 30,
      eventStatus: 'published',
      status: true
    });
    console.log('[seed] evento turístico creado');
  }
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  await connectDatabase();
  try {
    await runSeed();
  } finally {
    await disconnectDatabase();
  }
}
