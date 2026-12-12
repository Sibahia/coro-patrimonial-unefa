import Monument from '../monuments/model.js';
import PointOfInterest from '../pois/model.js';
import TourRoute from '../tours/model.js';
import Event from '../events/model.js';
import Incident from '../incidents/model.js';
import { ok } from '../../helpers/response.js';

/**
 * Endpoint agregador para el módulo de Guía Turístico y contexto del Agente IA.
 */
export async function getTouristGuideSummary(req, res) {
  const [monuments, pois, tours, events, openIncidentsCount] = await Promise.all([
    Monument.find({ status: true, publicationStatus: 'published' })
      .select('title code category period constructionType location conservationStatus audioGuideUrl images')
      .sort({ code: 1 })
      .limit(50),
    PointOfInterest.find({ status: true, publicationStatus: 'published' })
      .select('name code category location schedule isPartner isFeatured whatsappUrl')
      .sort({ isFeatured: -1, name: 1 })
      .limit(50),
    TourRoute.find({ status: true, publicationStatus: 'published' })
      .select('title code theme difficulty estimatedMinutes distanceMeters waypoints')
      .sort({ title: 1 })
      .limit(20),
    Event.find({ status: true, eventStatus: 'published' })
      .select('title startAt endAt venue category guideName')
      .sort({ startAt: 1 })
      .limit(20),
    Incident.countDocuments({ status: true, incidentStatus: { $ne: 'Resuelta' } })
  ]);

  return ok(res, {
    destination: {
      name: 'Centro Histórico de Santa Ana de Coro y Puerto de La Vela',
      region: 'Estado Falcón, Venezuela',
      unescoSince: 1993,
      centerCoordinates: { lat: 11.4045, lng: -69.6736 }
    },
    counts: {
      monuments: monuments.length,
      pois: pois.length,
      tours: tours.length,
      upcomingEvents: events.length,
      activeIncidents: openIncidentsCount
    },
    monuments,
    pois,
    tours,
    events
  });
}
