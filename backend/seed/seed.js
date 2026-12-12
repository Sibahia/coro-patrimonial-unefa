import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../../databases/mongoDb/connection.js';
import User from '../api/users/user.model.js';
import PointOfInterest from '../api/points-of-interest/point-of-interest.model.js';
import HeritageHouse from '../api/heritage-houses/heritage-house.model.js';
import TourRoute from '../api/tour-routes/tour-route.model.js';
import CitizenReport from '../api/reports/citizen-report.model.js';
import GuideConversation from '../api/guide/guide-conversation.model.js';

const pointSeed = [
  {
    name: 'Plaza Mayor de Coro',
    slug: 'plaza-mayor-de-coro',
    category: 'plaza',
    shortDescription: 'Corazón cívico del Centro Histórico, rodeado de casonas coloniales y republicanas.',
    description: 'La Plaza Mayor articula el trazado colonial de Coro. En su entorno se encuentran la Catedral, casas consistoriales y casonas de alto valor patrimonial.',
    history: 'Fue el centro administrativo y religioso de la ciudad desde el siglo XVI. Su diseño forma parte del conjunto declarado Patrimonio Mundial por la UNESCO.',
    location: { type: 'Point', coordinates: [-69.6770, 11.4050], address: 'Plaza Mayor, Coro 4101, Falcón' },
    visitInfo: { schedule: 'Abierta todo el día', ticketPrice: 'Gratis', accessibility: 'Acceso peatonal' },
    tags: ['plaza', 'unesco', 'centro histórico', 'fotografía'],
    publicationStatus: 'published',
    isFeatured: true
  },
  {
    name: 'Catedral de Coro',
    slug: 'catedral-de-coro',
    category: 'iglesia',
    shortDescription: 'Templo colonial con elementos barrocos y neoclásicos frente a la Plaza Mayor.',
    description: 'La Catedral de Santa Ana es uno de los edificios religiosos más representativos de Coro. Su fachada y torre campanario dominan el perfil del centro histórico.',
    history: 'Su construcción comenzó en el siglo XVI y fue reconstruida varias veces tras terremotos y saqueos. Conserva retablos y piezas de arte religioso.',
    location: { type: 'Point', coordinates: [-69.6765, 11.4054], address: 'Calle Zamora, frente a la Plaza Mayor, Coro' },
    visitInfo: { schedule: 'Lun-Sáb 8:00-12:00 / 15:00-18:00', ticketPrice: 'Entrada gratuita', accessibility: 'Acceso limitado' },
    tags: ['iglesia', 'catedral', 'arte religioso', 'colonial'],
    publicationStatus: 'published',
    isFeatured: true
  },
  {
    name: 'Iglesia San Francisco',
    slug: 'iglesia-san-francisco',
    category: 'iglesia',
    shortDescription: 'Conjunto religioso de gran valor arquitectónico y artístico.',
    description: 'La Iglesia y el convento de San Francisco forman uno de los conjuntos coloniales más completos de Coro. Destacan su claustro y sus retablos.',
    history: 'Fundada por la orden franciscana en el siglo XVII, ha sido restaurada para conservar su estructura original.',
    location: { type: 'Point', coordinates: [-69.6785, 11.4076], address: 'Calle San Francisco, Coro' },
    visitInfo: { schedule: 'Mar-Dom 9:00-12:00 / 15:00-17:00', ticketPrice: 'Gratis', accessibility: 'Acceso parcial' },
    tags: ['iglesia', 'convento', 'colonial', 'patrimonio'],
    publicationStatus: 'published',
    isFeatured: false
  },
  {
    name: 'Museo de Arte Coro',
    slug: 'museo-de-arte-coro',
    category: 'museo',
    shortDescription: 'Colección de arte sacro y patrimonio histórico de la región.',
    description: 'El museo reúne pintura, escultura y objetos litúrgicos que narran la historia de Coro y su influencia en el Caribe.',
    history: 'Ocupa una casona patrimonial restaurada y es una parada obligatoria para comprender el arte colonial venezolano.',
    location: { type: 'Point', coordinates: [-69.6760, 11.4060], address: 'Calle Zamora, Coro' },
    visitInfo: { schedule: 'Mar-Dom 9:00-17:00', ticketPrice: 'Entrada solidaria', accessibility: 'Acceso parcial' },
    tags: ['museo', 'arte', 'cultura', 'colonial'],
    publicationStatus: 'published',
    isFeatured: true
  },
  {
    name: 'Teatro Armonía',
    slug: 'teatro-armonia',
    category: 'teatro',
    shortDescription: 'Teatro histórico del centro, referente de la vida cultural de Coro.',
    description: 'El Teatro Armonía conserva el encanto de los teatros republicanos y ofrece actividades culturales durante todo el año.',
    history: 'Inaugurado a finales del siglo XIX, fue restaurado para recuperar su fachada y sala principal.',
    location: { type: 'Point', coordinates: [-69.6750, 11.4055], address: 'Calle Armonía, Coro' },
    visitInfo: { schedule: 'Según programación', ticketPrice: 'Variable', accessibility: 'Acceso parcial' },
    tags: ['teatro', 'cultura', 'música', 'republicano'],
    publicationStatus: 'published',
    isFeatured: false
  },
  {
    name: 'Mercado Municipal de Coro',
    slug: 'mercado-municipal-de-coro',
    category: 'mercado',
    shortDescription: 'Sabores y artesanía local en un espacio de encuentro ciudadano.',
    description: 'El mercado reúne productos frescos, artesanías y cocina local. Es una parada ideal para conocer la vida cotidiana del centro.',
    history: 'Su edificio forma parte de la trama urbana histórica y ha sido adaptado para el comercio contemporáneo.',
    location: { type: 'Point', coordinates: [-69.6790, 11.4030], address: 'Calle Federación, Coro' },
    visitInfo: { schedule: 'Lun-Sáb 6:00-18:00', ticketPrice: 'Gratis', accessibility: 'Acceso peatonal' },
    tags: ['mercado', 'gastronomía', 'artesanía', 'local'],
    publicationStatus: 'published',
    isFeatured: false
  },
  {
    name: 'Paseo Talavera',
    slug: 'paseo-talavera',
    category: 'monumento',
    shortDescription: 'Paseo urbano con vista a la arquitectura patrimonial de Coro.',
    description: 'El Paseo Talavera conecta espacios públicos y fachadas históricas. Es un punto de partida para recorrer el centro a pie.',
    history: 'Debe su nombre a una de las familias que impulsaron el desarrollo urbano de la ciudad.',
    location: { type: 'Point', coordinates: [-69.6740, 11.4082], address: 'Paseo Talavera, Coro' },
    visitInfo: { schedule: 'Abierto todo el día', ticketPrice: 'Gratis', accessibility: 'Acceso peatonal' },
    tags: ['paseo', 'arquitectura', 'fotografía', 'centro histórico'],
    publicationStatus: 'published',
    isFeatured: false
  }
];

const houseSeed = [
  {
    name: 'Casa de las Ventanas de Hierro',
    code: 'CAS-001',
    slug: 'casa-de-las-ventanas-de-hierro',
    address: 'Calle Zamora, Coro',
    constructionPeriod: 'Siglo XVIII',
    architecturalStyle: 'Colonial con influencias neoclásicas',
    heritageLevel: 'national',
    shortDescription: 'Casona emblemática por sus ventanas protegidas con rejas de hierro forjado.',
    history: 'Es una de las casas más fotografiadas de Coro. Su fachada combina muros de tapia y ventanas de hierro que le dan nombre.',
    ownersHistory: 'Perteneció a familias vinculadas al comercio y la política regional.',
    location: { type: 'Point', coordinates: [-69.6755, 11.4062], address: 'Calle Zamora, Coro' },
    visitInfo: { schedule: 'Visita exterior permanente', ticketPrice: 'Gratis', accessibility: 'Acceso peatonal' },
    tags: ['casona', 'hierro', 'fachada', 'patrimonio'],
    publicationStatus: 'published',
    isFeatured: true
  },
  {
    name: 'Casa del Tesoro',
    code: 'CAS-002',
    slug: 'casa-del-tesoro',
    address: 'Calle Zamora, Coro',
    constructionPeriod: 'Siglo XVIII',
    architecturalStyle: 'Colonial',
    heritageLevel: 'national',
    shortDescription: 'Casona de patio central y arcadas, hoy espacio cultural.',
    history: 'Su nombre remite a los relatos sobre tesoros ocultos y al valor simbólico de las casonas del centro.',
    ownersHistory: 'Fue residencia de comerciantes y posteriormente sede de instituciones culturales.',
    location: { type: 'Point', coordinates: [-69.6762, 11.4052], address: 'Calle Zamora, Coro' },
    visitInfo: { schedule: 'Mar-Dom 9:00-17:00', ticketPrice: 'Entrada solidaria', accessibility: 'Acceso parcial' },
    tags: ['casona', 'patio', 'cultura', 'colonial'],
    publicationStatus: 'published',
    isFeatured: true
  },
  {
    name: 'Casa de los Arcaya',
    code: 'CAS-003',
    slug: 'casa-de-los-arcaya',
    address: 'Calle Zamora, Coro',
    constructionPeriod: 'Siglo XVIII',
    architecturalStyle: 'Colonial',
    heritageLevel: 'regional',
    shortDescription: 'Residencia patrimonial con balcones y detalles republicanos.',
    history: 'La casa refleja la evolución urbana de Coro y la vida de las familias propietarias.',
    ownersHistory: 'Vinculada a la familia Arcaya, con presencia en la historia regional.',
    location: { type: 'Point', coordinates: [-69.6758, 11.4058], address: 'Calle Zamora, Coro' },
    visitInfo: { schedule: 'Visita exterior', ticketPrice: 'Gratis', accessibility: 'Acceso peatonal' },
    tags: ['casona', 'balcón', 'republicano', 'patrimonio'],
    publicationStatus: 'published',
    isFeatured: false
  },
  {
    name: 'Casa del Balcón de los Arcaya',
    code: 'CAS-004',
    slug: 'casa-del-balcon-de-los-arcaya',
    address: 'Calle Zamora, Coro',
    constructionPeriod: 'Siglo XIX',
    architecturalStyle: 'Republicano',
    heritageLevel: 'local',
    shortDescription: 'Casona con balcón de madera y carpintería tradicional.',
    history: 'Representa la transición entre la arquitectura colonial y republicana en el centro histórico.',
    ownersHistory: 'Fue residencia de familias locales y hoy forma parte del paisaje patrimonial.',
    location: { type: 'Point', coordinates: [-69.6768, 11.4057], address: 'Calle Zamora, Coro' },
    visitInfo: { schedule: 'Visita exterior', ticketPrice: 'Gratis', accessibility: 'Acceso peatonal' },
    tags: ['casona', 'balcón', 'madera', 'republicano'],
    publicationStatus: 'published',
    isFeatured: false
  }
];

async function seedUsers() {
  const passwordHash = await bcrypt.hash(process.env.SEED_PASSWORD || 'Prj16Coro2026!', 12);
  const users = [
    { name: 'Administrador', email: 'admin@prj16.local', role: 'admin' },
    { name: 'Editor patrimonial', email: 'editor@prj16.local', role: 'editor' },
    { name: 'Visitante', email: 'viewer@prj16.local', role: 'viewer' }
  ];

  for (const user of users) {
    await User.updateOne(
      { email: user.email },
      { $setOnInsert: { ...user, passwordHash, status: true } },
      { upsert: true }
    );
  }
  console.log('[seed] usuarios listos');
}

async function seedPlaces() {
  const points = [];
  for (const item of pointSeed) {
    const doc = await PointOfInterest.findOneAndUpdate(
      { slug: item.slug },
      { $setOnInsert: { ...item, status: true } },
      { upsert: true, new: true }
    );
    points.push(doc);
  }
  console.log(`[seed] ${points.length} puntos de interés listos`);

  const houses = [];
  for (const item of houseSeed) {
    const doc = await HeritageHouse.findOneAndUpdate(
      { code: item.code },
      { $setOnInsert: { ...item, status: true } },
      { upsert: true, new: true }
    );
    houses.push(doc);
  }
  console.log(`[seed] ${houses.length} casonas listas`);
  return { points, houses };
}

async function seedRoutes({ points, houses }) {
  const routeSeed = [
    {
      name: 'Ruta del Centro Histórico',
      slug: 'ruta-del-centro-historico',
      description: 'Recorrido a pie por la Plaza Mayor, la Catedral y las calles patrimoniales de Coro.',
      theme: 'general',
      durationMinutes: 90,
      distanceMeters: 1800,
      difficulty: 'easy',
      stops: [
        { order: 1, placeType: 'pointOfInterest', placeId: points[0]._id, title: points[0].name, estimatedMinutes: 20 },
        { order: 2, placeType: 'pointOfInterest', placeId: points[1]._id, title: points[1].name, estimatedMinutes: 20 },
        { order: 3, placeType: 'pointOfInterest', placeId: points[3]._id, title: points[3].name, estimatedMinutes: 25 },
        { order: 4, placeType: 'pointOfInterest', placeId: points[4]._id, title: points[4].name, estimatedMinutes: 25 }
      ],
      publicationStatus: 'published',
      isFeatured: true
    },
    {
      name: 'Ruta de las Casonas',
      slug: 'ruta-de-las-casonas',
      description: 'Un paseo por las fachadas, balcones y patios de las casonas más representativas.',
      theme: 'casonas',
      durationMinutes: 75,
      distanceMeters: 1200,
      difficulty: 'easy',
      stops: [
        { order: 1, placeType: 'heritageHouse', placeId: houses[0]._id, title: houses[0].name, estimatedMinutes: 20 },
        { order: 2, placeType: 'heritageHouse', placeId: houses[1]._id, title: houses[1].name, estimatedMinutes: 20 },
        { order: 3, placeType: 'heritageHouse', placeId: houses[2]._id, title: houses[2].name, estimatedMinutes: 15 },
        { order: 4, placeType: 'heritageHouse', placeId: houses[3]._id, title: houses[3].name, estimatedMinutes: 20 }
      ],
      publicationStatus: 'published',
      isFeatured: true
    },
    {
      name: 'Ruta de los Templos',
      slug: 'ruta-de-los-templos',
      description: 'Recorrido por la Catedral, San Francisco y los espacios de arte sacro.',
      theme: 'religioso',
      durationMinutes: 60,
      distanceMeters: 900,
      difficulty: 'moderate',
      stops: [
        { order: 1, placeType: 'pointOfInterest', placeId: points[1]._id, title: points[1].name, estimatedMinutes: 20 },
        { order: 2, placeType: 'pointOfInterest', placeId: points[2]._id, title: points[2].name, estimatedMinutes: 20 },
        { order: 3, placeType: 'pointOfInterest', placeId: points[3]._id, title: points[3].name, estimatedMinutes: 20 }
      ],
      publicationStatus: 'published',
      isFeatured: false
    }
  ];

  for (const item of routeSeed) {
    await TourRoute.findOneAndUpdate(
      { slug: item.slug },
      { $setOnInsert: { ...item, status: true } },
      { upsert: true, new: true }
    );
  }
  console.log(`[seed] ${routeSeed.length} recorridos listos`);
}

async function seedReports({ points, houses }) {
  if (await CitizenReport.countDocuments() > 0) {
    console.log('[seed] reportes ya existen');
    return;
  }

  await CitizenReport.create([
    {
      title: 'Luminaria dañada en la Plaza Mayor',
      description: 'Una de las luminarias del lado norte no enciende desde hace una semana.',
      category: 'lighting',
      placeType: 'pointOfInterest',
      placeId: points[0]._id,
      location: { type: 'Point', coordinates: [-69.6771, 11.4051], address: 'Plaza Mayor, Coro' },
      reporter: { name: 'Vecino del centro', email: 'vecino@example.com' },
      reportStatus: 'reviewing',
      priority: 'medium',
      status: true
    },
    {
      title: 'Fachada con desprendimiento leve',
      description: 'Se observa desprendimiento de friso en el alero de una casona. No hay riesgo inmediato.',
      category: 'damage',
      placeType: 'heritageHouse',
      placeId: houses[0]._id,
      location: { type: 'Point', coordinates: [-69.6756, 11.4061], address: 'Calle Zamora, Coro' },
      reporter: { name: 'Turista' },
      reportStatus: 'pending',
      priority: 'high',
      status: true
    },
    {
      title: 'Basura acumulada en calle patrimonial',
      description: 'Se solicita limpieza en el tramo peatonal durante el fin de semana.',
      category: 'cleaning',
      placeType: 'other',
      location: { type: 'Point', coordinates: [-69.6769, 11.4059], address: 'Calle Zamora, Coro' },
      reporter: { name: 'Comerciante local', phone: '+58 400 000 0000' },
      reportStatus: 'resolved',
      priority: 'low',
      resolutionNotes: 'Se coordinó la recolección con el equipo municipal.',
      resolvedAt: new Date(),
      status: true
    }
  ]);
  console.log('[seed] reportes de ejemplo listos');
}

async function seedGuide({ points, houses }) {
  const existing = await GuideConversation.findOne({ sessionId: 'seed-session' });
  if (existing) {
    console.log('[seed] conversación de ejemplo ya existe');
    return;
  }

  await GuideConversation.create({
    sessionId: 'seed-session',
    language: 'es',
    messages: [
      {
        role: 'user',
        content: '¿Qué casonas puedo visitar en el centro histórico?'
      },
      {
        role: 'assistant',
        content: 'Te recomiendo la Casa de las Ventanas de Hierro y la Casa del Tesoro. Ambas están sobre la Calle Zamora y forman parte de la Ruta de las Casonas.',
        sources: [
          { entity: 'HeritageHouse', id: houses[0]._id, title: houses[0].name, url: `/casonas/${houses[0].slug}` },
          { entity: 'HeritageHouse', id: houses[1]._id, title: houses[1].name, url: `/casonas/${houses[1].slug}` }
        ],
        provider: 'local'
      }
    ],
    context: {
      pointOfInterestIds: [],
      heritageHouseIds: [houses[0]._id, houses[1]._id],
      routeIds: []
    },
    provider: 'local',
    status: true
  });
  console.log('[seed] conversación de ejemplo lista');
}

async function seed() {
  await connectDatabase();
  await seedUsers();
  const places = await seedPlaces();
  await seedRoutes(places);
  await seedReports(places);
  await seedGuide(places);
  console.log('[seed] contenido de ejemplo listo');
  await disconnectDatabase();
}

seed().catch(async (error) => {
  console.error('[seed] error:', error.message);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
