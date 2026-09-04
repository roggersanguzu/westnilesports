# West Nile Sports implementation checklist

Updated: September 2026

## Platform foundation

- [x] Responsive public landing page
- [x] Dynamic routes and detailed article presentation
- [x] MongoDB models and connection caching
- [x] Cloudinary signed upload foundation
- [x] Role model for Super Admin, Admin, Contributor and Fan
- [x] Registration, login, logout and HTTP-only session cookies
- [x] Protected account, admin and Super Admin routes
- [x] Responsive Fan, Contributor, Admin and Super Admin dashboards
- [x] Super Admin account suspension, reactivation, role and password-reset API
- [x] Admin-only article approval and publication API
- [x] One-time Super Admin bootstrap
- [x] Contributor content states: draft, review and published
- [x] Contact submission persistence
- [x] Audit log model
- [x] SEO metadata, article metadata, sitemap, robots and structured data
- [x] English, Luganda, French and Arabic interface preferences
- [x] Light and dark themes
- [x] Right-to-left Arabic layout
- [x] Live match event stream
- [x] Scheduled source availability monitoring
- [x] Licensed sports-provider adapter
- [x] Facebook Page moderation import adapter

## Requested supporter features

- [x] Hot Take data model and interactive entry points
- [ ] Complete Hot Take voting persistence and abuse controls
- [ ] Tactical chalkboard editor
- [ ] Persistent referee rating workflow
- [ ] Location-aware virtual tailgate rooms
- [ ] Creator commentary broadcasting
- [x] No-spoiler interface mode
- [ ] Fantasy trade evaluation engine
- [ ] Database-driven rivalry timelines
- [x] Sport preference capture during registration
- [ ] Full team, topic and region feed controls
- [ ] Persistent player prediction scoring
- [ ] Live heatmap and shot data ingestion
- [x] Match momentum visualisation
- [ ] Player radar comparison
- [ ] Contract and squad-cost visualiser
- [ ] Injury impact matrix
- [x] Loyalty badge entry point and account counter
- [x] Grassroots and school-sport navigation
- [ ] Browser audio recording and Cloudinary upload
- [ ] Moderated merchandise marketplace
- [x] Venue guide routes

## Operational requirements before launch

- [ ] Replace placeholder MongoDB connection with a working cluster URI
- [ ] Configure a Cloudinary cloud name and signed upload preset
- [ ] Configure SMTP for password reset and notifications
- [ ] Add a licensed sports-data API URL and key
- [ ] Use a Facebook Page ID and Page access token
- [ ] Set a Super Admin password of at least 12 characters
- [ ] Complete accessibility and browser testing with real content
- [ ] Complete legal review for imported photographs and excerpts
