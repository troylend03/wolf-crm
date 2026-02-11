import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import bcrypt from 'bcryptjs';
import * as schema from './schema';

async function seed() {
  const sql = neon(process.env.DATABASE_URL!);
  const db = drizzle(sql, { schema });

  console.log('Seeding database...');

  // 1. Seed Users
  const passwordHash = await bcrypt.hash('wolf2025', 12);

  const teamMembers = [
    { name: 'Troy Lendman', email: 'troy@wolffinancial.com' },
    { name: 'Scott Wolf', email: 'scott@wolffinancial.com' },
    { name: 'Evan', email: 'evan@wolffinancial.com' },
    { name: 'Chelsea', email: 'chelsea@wolffinancial.com' },
    { name: 'Eva', email: 'eva@wolffinancial.com' },
    { name: 'Jake Crypto', email: 'jake@wolffinancial.com' },
    { name: 'Ryan', email: 'ryan@wolffinancial.com' },
  ];

  const insertedUsers = await db
    .insert(schema.users)
    .values(teamMembers.map(m => ({ ...m, passwordHash })))
    .returning();

  console.log(`Seeded ${insertedUsers.length} users`);
  const userMap = Object.fromEntries(insertedUsers.map(u => [u.name, u.id]));

  // 2. Seed Shows
  const showsData = [
    { name: 'Wolf Financial Daily Space', color: '#0E61FC', format: 'spaces', defaultDayOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], defaultTime: '09:00', defaultDurationMinutes: 60, guestSlots: 8, createdById: userMap['Scott Wolf'] },
    { name: 'Wolf Bitcoin Weekly', color: '#FF9F0A', format: 'spaces', defaultDayOfWeek: ['Tue'], defaultTime: '12:00', defaultDurationMinutes: 90, guestSlots: 4, createdById: userMap['Troy Lendman'] },
    { name: 'Wolf Trading Live', color: '#34C759', format: 'livestream', defaultDayOfWeek: ['Tue', 'Thu'], defaultTime: '14:00', defaultDurationMinutes: 120, guestSlots: 6, createdById: userMap['Scott Wolf'] },
    { name: 'Wolf Interviews', color: '#AF52DE', format: 'recording', defaultDayOfWeek: ['Thu'], defaultTime: '10:00', defaultDurationMinutes: 45, guestSlots: 1, createdById: userMap['Troy Lendman'] },
    { name: 'Wolf After Hours', color: '#FF375F', format: 'spaces', defaultDayOfWeek: ['Sat'], defaultTime: '20:00', defaultDurationMinutes: 90, guestSlots: 5, createdById: userMap['Jake Crypto'] },
  ];

  const insertedShows = await db.insert(schema.shows).values(showsData).returning();
  console.log(`Seeded ${insertedShows.length} shows`);

  // 3. Seed Guests
  const guestsData = [
    { name: 'Dan Niles', xHandle: '@DanNiles', email: 'dan@satorifund.com', bio: 'Founder & Portfolio Manager at Satori Fund. Regular CNBC contributor. 20+ years on Wall Street covering tech and macro.', followerCount: 385000, categoryTags: ['analyst', 'macro', 'stocks', 'tech'], temperatureTags: ['great_energy', 'knowledgeable', 'professional'], contentTypeFit: ['spaces', 'livestream'], availabilityDays: ['Mon', 'Tue', 'Wed', 'Thu'], frequency: 'Weekly', lifecycleStage: 'retained', source: 'referral', qualityScore: 9.2, responseRate: 85, totalAppearances: 12, lastAppearanceDate: new Date('2025-01-28'), lastContactedDate: new Date('2025-02-01'), dmsOpen: true, region: 'West Coast', timezone: 'America/Los_Angeles', flag: 'none', partnershipPotential: ['affiliate', 'client', 'street_team', 'sponsor', 'collaborator'], followerCountAtFirstContact: 310000, followerSnapshots: [{ date: new Date('2024-06-15').toISOString(), count: 310000, source: 'first_contact' }, { date: new Date('2024-10-08').toISOString(), count: 343000, source: 'pre_appearance' }, { date: new Date('2024-10-10').toISOString(), count: 345000, source: 'post_appearance' }, { date: new Date('2025-01-14').toISOString(), count: 372000, source: 'pre_appearance' }, { date: new Date('2025-01-28').toISOString(), count: 385000, source: 'post_appearance' }], createdById: userMap['Evan'], lastInvitedById: userMap['Evan'], lastInvitedFromAccount: '@WolfFinancial' },
    { name: 'Raoul Pal', xHandle: '@RaoulGMI', bio: 'CEO of Real Vision. Global macro investor.', followerCount: 1200000, categoryTags: ['macro', 'crypto'], temperatureTags: ['great_energy', 'knowledgeable'], contentTypeFit: ['spaces', 'livestream'], lifecycleStage: 'appeared', source: 'dm', qualityScore: 8.8, responseRate: 60, totalAppearances: 3, lastAppearanceDate: new Date('2025-01-20'), dmsOpen: true, region: 'International', timezone: 'Atlantic/Bermuda', flag: 'none', createdById: userMap['Troy Lendman'], lastInvitedById: userMap['Troy Lendman'], spottedBy: userMap['Troy Lendman'], spottedAt: new Date('2024-09-01'), spottedWhere: 'Late night crypto spaces' },
    { name: 'Scott Melker', xHandle: '@ScottMelker', bio: 'The Wolf of All Streets. Crypto trader & podcast host.', followerCount: 680000, categoryTags: ['trader', 'crypto'], temperatureTags: ['great_energy', 'professional'], lifecycleStage: 'retained', source: 'dm', qualityScore: 8.5, responseRate: 90, totalAppearances: 8, flag: 'none', createdById: userMap['Evan'] },
    { name: 'Crypto Kaleo', xHandle: '@CryptoKaleo', bio: 'Full-time crypto trader.', followerCount: 570000, categoryTags: ['trader', 'crypto'], temperatureTags: ['great_energy'], lifecycleStage: 'appeared', source: 'inbound', qualityScore: 7.5, totalAppearances: 4, flag: 'none', createdById: userMap['Chelsea'] },
    { name: 'GCR', xHandle: '@GCRClassic', bio: 'Legendary crypto trader.', followerCount: 420000, categoryTags: ['trader', 'crypto', 'defi'], temperatureTags: ['unpredictable'], lifecycleStage: 'prospect', source: 'dm', qualityScore: null, totalAppearances: 0, flag: 'none', createdById: userMap['Troy Lendman'] },
    { name: 'Hsaka', xHandle: '@HsakaTrades', bio: 'Crypto analyst and trader.', followerCount: 350000, categoryTags: ['trader', 'crypto'], temperatureTags: ['knowledgeable'], lifecycleStage: 'contacted', source: 'dm', qualityScore: 7.0, totalAppearances: 1, flag: 'none', createdById: userMap['Eva'] },
    { name: 'Lyn Alden', xHandle: '@LynAldenContact', bio: 'Investment strategist.', followerCount: 890000, categoryTags: ['analyst', 'macro', 'bitcoin'], temperatureTags: ['knowledgeable', 'professional'], lifecycleStage: 'appeared', source: 'referral', qualityScore: 9.5, responseRate: 70, totalAppearances: 5, flag: 'none', createdById: userMap['Troy Lendman'] },
    { name: 'Peter Schiff', xHandle: '@PeterSchiff', bio: 'CEO of Euro Pacific Capital. Gold bug.', followerCount: 950000, categoryTags: ['analyst', 'macro', 'stocks'], temperatureTags: ['great_energy', 'unpredictable'], lifecycleStage: 'appeared', source: 'inbound', qualityScore: 7.8, totalAppearances: 2, flag: 'caution', flagReason: 'Can get combative about Bitcoin. Brief hosts before the show.', flaggedById: userMap['Chelsea'], flaggedAt: new Date('2025-01-20'), createdById: userMap['Chelsea'] },
    { name: 'Jim Bianco', xHandle: '@biaboratory', bio: 'President of Bianco Research.', followerCount: 280000, categoryTags: ['analyst', 'macro'], temperatureTags: ['knowledgeable', 'professional'], lifecycleStage: 'responded', source: 'dm', qualityScore: 8.0, totalAppearances: 1, flag: 'none', createdById: userMap['Evan'] },
    { name: 'Zack Guzman', xHandle: '@zaboratory', bio: 'Financial journalist.', followerCount: 45000, categoryTags: ['reporter', 'stocks', 'tech'], temperatureTags: ['professional'], lifecycleStage: 'appeared', source: 'conference', qualityScore: 7.2, totalAppearances: 3, flag: 'none', createdById: userMap['Ryan'], spottedBy: userMap['Ryan'], spottedWhere: 'Consensus 2024' },
    { name: 'Kate Rooney', xHandle: '@Kr00ney', bio: 'CNBC tech reporter.', followerCount: 32000, categoryTags: ['reporter', 'stocks'], temperatureTags: ['professional'], lifecycleStage: 'prospect', source: 'referral', qualityScore: null, totalAppearances: 0, flag: 'none', createdById: userMap['Chelsea'], spottedBy: userMap['Chelsea'], spottedWhere: 'CNBC segment' },
    { name: 'Anthony Pompliano', xHandle: '@APompliano', bio: 'CEO of Professional Capital Management. Bitcoin advocate.', followerCount: 1600000, categoryTags: ['influencer', 'crypto', 'bitcoin'], temperatureTags: ['great_energy'], lifecycleStage: 'retained', source: 'dm', qualityScore: 8.2, responseRate: 75, totalAppearances: 10, flag: 'none', createdById: userMap['Scott Wolf'] },
  ];

  const insertedGuests = await db
    .insert(schema.guests)
    .values(guestsData.map(g => ({
      ...g,
      categoryTags: g.categoryTags || [],
      temperatureTags: g.temperatureTags || [],
      contentTypeFit: g.contentTypeFit || [],
      partnershipPotential: g.partnershipPotential || [],
      availabilityDays: g.availabilityDays || [],
      followerSnapshots: g.followerSnapshots || [],
      conversationHistory: [],
      spottedById: g.spottedBy || null,
    })))
    .returning();

  console.log(`Seeded ${insertedGuests.length} guests`);

  // 4. Seed Notifications
  const notificationsData = [
    { userId: userMap['Troy Lendman'], title: 'New guest submitted', message: 'Alex Thompson filled out the intake form', type: 'intake_submission', read: false },
    { userId: userMap['Troy Lendman'], title: 'Show reminder', message: 'Wolf Daily Space starts in 1 hour', type: 'show_reminder', read: false },
    { userId: userMap['Troy Lendman'], title: 'Invite accepted', message: "Dan Niles confirmed for Thursday's show", type: 'invite_response', read: true },
    { userId: userMap['Troy Lendman'], title: 'Rating needed', message: "Rate guests from yesterday's Wolf Trading Live", type: 'rating_needed', read: true },
    { userId: userMap['Troy Lendman'], title: 'Follow-up reminder', message: "Raoul Pal hasn't been contacted in 30 days", type: 'follow_up', read: true },
  ];

  await db.insert(schema.notifications).values(notificationsData);
  console.log(`Seeded ${notificationsData.length} notifications`);

  // 5. Seed DM Templates
  const templatesData = [
    { name: 'Initial Invite', category: 'invite', content: 'Hey {guest_name}! Love your content. Would you be interested in joining us on {show_name} on {date} at {time}? We think our audience would love your perspective on the markets.', createdById: userMap['Scott Wolf'] },
    { name: 'Follow-up', category: 'follow_up', content: "Hey {guest_name}, just following up on our invite for {show_name}. We'd love to have you on! Let me know if the timing works or if we need to find a better slot.", createdById: userMap['Evan'] },
    { name: 'Thank You', category: 'thank_you', content: "Thanks so much for joining us on {show_name} today, {guest_name}! The audience loved your insights. Would love to have you back!", createdById: userMap['Scott Wolf'] },
  ];

  await db.insert(schema.dmTemplates).values(templatesData);
  console.log(`Seeded ${templatesData.length} DM templates`);

  console.log('\nSeeding complete!');
}

seed().catch(console.error);
