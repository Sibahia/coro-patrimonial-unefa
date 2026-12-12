import Monument from '../../api/monuments/model.js';

export const CORO_MONUMENTS = [
  {
    code: 'MON-001',
    title: 'Catedral Basílica Menor de Santa Ana de Coro',
    category: 'Religioso',
    period: 'Siglo XVI (1583)',
    constructionType: 'Mampostería',
    location: {
      lat: 11.4079,
      lng: -69.6753,
      address: 'Calle Zamora con Calle Talavera, Casco Histórico',
      sector: 'Plaza Bolívar'
    },
    history: 'Primera catedral construida en Tierra Firme americana, iniciada en 1583 como símbolo de la arquitectura religiosa colonial española.',
    architecturalSummary: 'Planta basilical de tres naves, torre campanario de piedra y tapia con techumbre de tejas criollas.',
    conservationStatus: 'Excelente',
    publicationStatus: 'published',
    status: true
  },
  {
    code: 'MON-002',
    title: 'Balcón de los Arcaya',
    category: 'Casona',
    period: 'Siglo XVIII',
    constructionType: 'Adobe',
    location: {
      lat: 11.4063,
      lng: -69.6761,
      address: 'Calle Zamora con Calle Federación, Casco Histórico',
      sector: 'Centro Histórico'
    },
    history: 'Casona colonial de dos plantas que exhibe uno de los balcones corridos de madera torneada más representativos de Coro.',
    architecturalSummary: 'Muros de adobe y tapia pisada, patio central con corredores y alero amplio en madera.',
    conservationStatus: 'Regular',
    publicationStatus: 'published',
    status: true
  },
  {
    code: 'MON-003',
    title: 'Casa de las Ventanas de Hierro',
    category: 'Casona',
    period: 'Siglo XVIII (1764)',
    constructionType: 'Tapia',
    location: {
      lat: 11.4055,
      lng: -69.6747,
      address: 'Calle Zamora frente a la Plaza San Clemente',
      sector: 'San Clemente'
    },
    history: 'Construida por Don José Garcés de la Colina en 1764; célebre por sus rejas de hierro forjado importadas y portada barroca en barro.',
    architecturalSummary: 'Fachada asimétrica de tapia encalada, portalón con molduras barrocas y ventanales con celosías.',
    conservationStatus: 'Excelente',
    publicationStatus: 'published',
    status: true
  },
  {
    code: 'MON-004',
    title: 'Iglesia y Convento de San Francisco',
    category: 'Religioso',
    period: 'Siglo XVII',
    constructionType: 'Tapia',
    location: {
      lat: 11.4042,
      lng: -69.6731,
      address: 'Calle Zamora con Calle Colón',
      sector: 'San Francisco'
    },
    history: 'Conjunto conventual franciscano levantado originalmente en el siglo XVII y reconstruido en el XIX tras la Guerra Federal.',
    architecturalSummary: 'Nave única con torre neogótica anexa y claustro colonial de corredores arqueados.',
    conservationStatus: 'Regular',
    publicationStatus: 'published',
    status: true
  },
  {
    code: 'MON-005',
    title: 'Museo Diocesano Lucas Guillermo Castillo',
    category: 'Museo',
    period: 'Siglo XVII',
    constructionType: 'Bahareque',
    location: {
      lat: 11.4041,
      lng: -69.6728,
      address: 'Calle Colón con Calle Zamora, antiguo Convento Franciscano',
      sector: 'San Francisco'
    },
    history: 'Alberga una de las colecciones de arte sacro, imaginería y orfebrería colonial más valiosas del occidente venezolano.',
    architecturalSummary: 'Claustro de muros gruesos de bahareque y tapia, techos de caña brava y corredores perimetrales.',
    conservationStatus: 'Excelente',
    publicationStatus: 'published',
    status: true
  }
];

export async function seedCoroMonuments() {
  for (const item of CORO_MONUMENTS) {
    await Monument.updateOne(
      { code: item.code },
      { $setOnInsert: item },
      { upsert: true }
    );
  }
  return Monument.find({ code: { $in: CORO_MONUMENTS.map((m) => m.code) }, status: true });
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  import('dotenv/config').then(async () => {
    const { connectDatabase, disconnectDatabase } = await import('../../databases/mongodb.js');
    await connectDatabase();
    const docs = await seedCoroMonuments();
    console.log(`[seeder] ${docs.length} monumentos históricos de Coro listos`);
    await disconnectDatabase();
  }).catch((err) => {
    console.error('[seeder] error:', err.message);
    process.exit(1);
  });
}
