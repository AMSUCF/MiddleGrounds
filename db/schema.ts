import { sqliteTable, text, real, integer, index } from 'drizzle-orm/sqlite-core';
export const records = sqliteTable('observations', {
  id:text('id').primaryKey(), owner:text('owner').notNull(), area:text('area').notNull(),
  ref:text('ref'), x:real('x').notNull(), y:real('y').notNull(),
  track:text('track'), status:text('status'),
  title:text('title').notNull(), notes:text('notes').notNull(), date:text('date').notNull(),
  photo:text('photo'), height:real('height_ft'), spread:real('spread_ft'), updated:integer('updated').notNull()
}, t => [index('owner_date').on(t.owner,t.date)]);
