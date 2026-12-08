/* AgriRent – shared store: auth, equipment, bookings, wishlist, notifications, chat, drivers, SVG charts */
const LS_USERS = 'agrirent_users_v1';
const LS_SESSION = 'agrirent_session_v1';
const LS_BOOKINGS = 'agrirent_bookings_v1';
const LS_CUSTOM_EQUIP = 'agrirent_custom_equip_v1';
const LS_WISHLIST = 'agrirent_wishlist_v1';
const LS_MAINT = 'agrirent_maint_v1';
const LS_MSGS = 'agrirent_msgs_v1';
const LS_DRIVERS = 'agrirent_drivers_v1';

const FALLBACK_IMG = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f3322"/><stop offset="1" stop-color="#40b57d"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><text x="50%" y="47%" font-size="72" text-anchor="middle" fill="#fefae0">🚜</text><text x="50%" y="62%" font-size="28" text-anchor="middle" fill="white" font-family="Arial">AgriRent Equipment</text></svg>`);

const EQUIP_PRESETS = [
  { label:'Tractor', url:'https://images.unsplash.com/photo-1592803198182-9a91b7fca34e?auto=format&fit=crop&w=800&q=80' },
  { label:'Harvester', url:'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80' },
  { label:'Agri Drone', url:'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=800&q=80' },
  { label:'Tillage', url:'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80' },
  { label:'Sprayer', url:'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=800&q=80' }
];

const BASE_EQUIPMENT = [
  {id:'eq-tractor-jd', name:'John Deere 5075E Tractor – 75HP', category:'Tractors', price:1800, location:'Ludhiana, Punjab', rating:4.9, trips:132, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/John_Deere_6310.jpg/960px-John_Deere_6310.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'75HP 4WD utility tractor with heavy-duty PTO and optional trained driver.', specs:{Power:'75 HP',Fuel:'Diesel',Drive:'4WD',Year:'2023'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-tractor-mf', name:'Massey Ferguson 7250 PowerUp', category:'Tractors', price:1500, location:'Indore, MP', rating:4.8, trips:98, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Massey_Ferguson_tractor%2C_Syria.jpg/960px-Massey_Ferguson_tractor%2C_Syria.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'50HP fuel-efficient workhorse ideal for rotavator, seed drill and trolley haulage.', specs:{Power:'50 HP',Fuel:'Diesel',Drive:'2WD',Year:'2022'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-combine', name:'Combine Harvester – Wheat & Paddy', category:'Harvesters', price:5500, location:'Karnal, Haryana', rating:4.9, trips:64, img:'https://upload.wikimedia.org/wikipedia/commons/e/ef/Combine_harvester_-_geograph.org.uk_-_148023.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'High-capacity 14ft cutter combine with grain tank and straw chopper.', specs:{Width:'14 ft',Capacity:'1.2 acre/hr',Fuel:'Diesel'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-rotavator', name:'Rotavator 7ft Heavy Duty', category:'Tillage', price:650, location:'Nashik, Maharashtra', rating:4.7, trips:210, img:'https://upload.wikimedia.org/wikipedia/commons/b/b7/Rotary_tiller_compact.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'42-blade multi-speed rotavator for fine seedbed prep across all soil types.', specs:{Width:'7 ft',Blades:'42',PTO:'540 RPM'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-seeddrill', name:'Seed-Cum-Fertilizer Drill 9-Row', category:'Seeding', price:700, location:'Jaipur, Rajasthan', rating:4.6, trips:145, img:'https://upload.wikimedia.org/wikipedia/commons/2/27/Old_seed_drill%2C_near_Baughton_Hill_Farm_-_geograph.org.uk_-_653643.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Precision seed drill for wheat, gram, cumin. Adjustable depth with fertilizer box.', specs:{Rows:'9',Spacing:'Adjustable',Hopper:'80 kg'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-sprayer', name:'Boom Sprayer 400L Tractor Mounted', category:'Spraying', price:900, location:'Guntur, AP', rating:4.8, trips:88, img:'https://upload.wikimedia.org/wikipedia/commons/f/f7/Tractor_and_boom_sprayer_degania_spayer_archive-005.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'12m wide boom sprayer with 400L tank — cuts chemical waste by 30%.', specs:{Tank:'400 L',Boom:'12 m',Pump:'Diaphragm'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-drone', name:'Agri Spray Drone – DJI Agras Type', category:'Drones', price:2500, location:'Coimbatore, TN', rating:5.0, trips:41, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/2018._Drone_demonstration._Aerial_Pesticide_Application_Training_%28APAT%29._Davis%2C_California._%2840800389955%29.jpg/960px-2018._Drone_demonstration._Aerial_Pesticide_Application_Training_%28APAT%29._Davis%2C_California._%2840800389955%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'10L smart agricultural spray drone with DGCA-certified pilot included.', specs:{Tank:'10 L',Coverage:'8-10 acre/day',Pilot:'Included'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-baler', name:'Square Straw Baler', category:'Harvesting', price:2200, location:'Patiala, Punjab', rating:4.7, trips:52, img:'https://upload.wikimedia.org/wikipedia/commons/c/ca/Baler_at_work_-_geograph.org.uk_-_206989.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Paddy straw baler for zero-burning residue management, includes twine.', specs:{Bale:'45 kg',Output:'300 bale/day'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-pump', name:'Solar + Diesel Irrigation Pump 7.5HP', category:'Irrigation', price:550, location:'Ahmednagar, MH', rating:4.6, trips:176, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Irrigation_Herxheim_pump.jpg/960px-Irrigation_Herxheim_pump.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'7.5HP hybrid pump set with 100m HDPE pipe and quick delivery.', specs:{Power:'7.5 HP',Head:'60 m',Pipe:'100 m'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-mahindra-575', name:'Mahindra 575 DI XP Plus – 47HP', category:'Tractors', price:1400, location:'Pune, Maharashtra', rating:4.8, trips:154, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Mahindra_Tractor%2C_India.jpg/960px-Mahindra_Tractor%2C_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Reliable 47HP ELS engine tractor with dual-acting power steering.', specs:{Power:'47 HP',Fuel:'Diesel',Drive:'2WD',Year:'2023'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-swaraj-855', name:'Swaraj 855 FE 4WD – 52HP', category:'Tractors', price:1600, location:'Jalandhar, Punjab', rating:4.9, trips:189, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Agriculture_in_India_tractor_farming_Punjab_preparing_field_for_a_wheat_crop_without_burning_previous_crop_stalk.jpg/960px-Agriculture_in_India_tractor_farming_Punjab_preparing_field_for_a_wheat_crop_without_burning_previous_crop_stalk.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Heavy-duty 52HP 4WD tractor built for puddling, laser leveling, and haulage.', specs:{Power:'52 HP',Fuel:'Diesel',Drive:'4WD',Year:'2024'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-sonalika-60', name:'Sonalika DI 60 Sikander – 60HP', category:'Tractors', price:1700, location:'Hisar, Haryana', rating:4.7, trips:112, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sonalika_D1-47_RX_Tractor_With_Carriage_-_ISKCON_Campus_-_Mayapur_-_Nadia_20170815154838.jpg/960px-Sonalika_D1-47_RX_Tractor_With_Carriage_-_ISKCON_Campus_-_Mayapur_-_Nadia_20170815154838.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'High-torque 60HP tractor with 12+12 shuttle tech transmission.', specs:{Power:'60 HP',Fuel:'Diesel',Drive:'4WD',Year:'2023'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-kubota-mu5502', name:'Kubota MU5502 4WD – 50HP', category:'Tractors', price:1650, location:'Erode, Tamil Nadu', rating:4.9, trips:95, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Kubota_M35GX_tractor_MD1.jpg/960px-Kubota_M35GX_tractor_MD1.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Japanese E-CDIS engine with low vibration and superior paddy field traction.', specs:{Power:'50 HP',Fuel:'Diesel',Drive:'4WD',Year:'2024'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-newholland-3630', name:'New Holland 3630 TX Special – 55HP', category:'Tractors', price:1600, location:'Bhopal, MP', rating:4.8, trips:141, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/2014_Ci%C4%85gnik_New_Holland_TS135A.jpg/960px-2014_Ci%C4%85gnik_New_Holland_TS135A.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'55HP turbo-charged tractor with 12+3 creeper gear for rotavator & baler.', specs:{Power:'55 HP',Fuel:'Diesel',Drive:'2WD',Year:'2023'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-eicher-557', name:'Eicher 557 50HP Heavy Duty', category:'Tractors', price:1450, location:'Kota, Rajasthan', rating:4.6, trips:87, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Eicher_Diesel_Affalterthal-20190831-RM-130711.jpg/960px-Eicher_Diesel_Affalterthal-20190831-RM-130711.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Fuel-efficient 50HP tractor ideal for deep ploughing and trolley transport.', specs:{Power:'50 HP',Fuel:'Diesel',Drive:'2WD',Year:'2022'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-claas-crop-tiger', name:'CLAAS Crop Tiger 40 Track Harvester', category:'Harvesters', price:6200, location:'Cuttack, Odisha', rating:4.9, trips:58, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f7/CLAAS_Dominator_96_V%C3%A4sterby_01.jpg/960px-CLAAS_Dominator_96_V%C3%A4sterby_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Rubber-track paddy harvester for wet & marshy fields with minimal grain loss.', specs:{Width:'10 ft',Track:'Rubber',Fuel:'Diesel'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-kartar-4000', name:'Kartar 4000 Multi-Crop Combine', category:'Harvesters', price:5800, location:'Bathinda, Punjab', rating:4.8, trips:73, img:'https://upload.wikimedia.org/wikipedia/commons/f/f3/Combine_Jyohana_05a9119cv.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Self-propelled 14ft combine for wheat, paddy, mustard, and soybean.', specs:{Width:'14 ft',Capacity:'1.4 acre/hr',Fuel:'Diesel'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-sugarcane-harvester', name:'Shaktiman Sugarcane Harvester', category:'Harvesters', price:7500, location:'Kolhapur, MH', rating:4.9, trips:34, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Piracicaba_10_2008_Sugarcane_harvester_199.jpg/960px-Piracicaba_10_2008_Sugarcane_harvester_199.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'High-speed billet sugarcane harvester with detrashing blower.', specs:{Power:'173 HP',Output:'15 ton/hr',Operator:'Included'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-maize-harvester', name:'2-Row Maize & Corn Harvester', category:'Harvesters', price:4200, location:'Davangere, Karnataka', rating:4.7, trips:46, img:'https://upload.wikimedia.org/wikipedia/commons/c/c2/Harvesting_Maize_-_geograph.org.uk_-_1544304.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Tractor-mounted 2-row corn cob picker and stalk shredder.', specs:{Rows:'2',Capacity:'0.8 acre/hr',PTO:'540 RPM'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-laser-leveler', name:'Laser Land Leveler – Trimble System', category:'Tillage', price:1200, location:'Amritsar, Punjab', rating:4.9, trips:165, img:'https://upload.wikimedia.org/wikipedia/commons/7/7c/Scraper_CAT_631E.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Precision laser-guided bucket leveler; saves 25% irrigation water.', specs:{Width:'7 ft',Accuracy:'±2 mm',Range:'400 m'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-mb-plough', name:'2-Bottom Reversible MB Plough', category:'Tillage', price:600, location:'Ujjain, MP', rating:4.7, trips:128, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Deutz-Fahr_tractor_with_a_plough_at_Werktuigendagen_2007.jpg/960px-Deutz-Fahr_tractor_with_a_plough_at_Werktuigendagen_2007.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Hydraulic reversible mould board plough for deep primary tillage.', specs:{Bottoms:'2',Depth:'12 inch',Hitch:'Cat-II'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-disc-harrow', name:'16-Disc Heavy Offset Disc Harrow', category:'Tillage', price:550, location:'Meerut, UP', rating:4.6, trips:192, img:'https://upload.wikimedia.org/wikipedia/commons/e/e7/Tractor_and_harrow_-_geograph.org.uk_-_1763052.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Boron-steel notched discs for breaking hard clods and mixing crop residue.', specs:{Discs:'16',Width:'6.5 ft',Weight:'480 kg'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-subsoiler', name:'3-Tyne Deep Subsoiler Chisel Plough', category:'Tillage', price:750, location:'Rajkot, Gujarat', rating:4.8, trips:67, img:'https://upload.wikimedia.org/wikipedia/commons/f/f1/Peat_wastage%2C_Black_Bush%2C_Whittlesey%2C_Cambs_-_geograph.org.uk_-_154833.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Breaks hardpan up to 20 inches deep to improve root growth and drainage.', specs:{Tynes:'3',Depth:'20 inch',ReqHP:'55+ HP'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-power-tiller', name:'VST Shakti 130DI Power Tiller 13HP', category:'Tillage', price:850, location:'Guwahati, Assam', rating:4.7, trips:134, img:'https://upload.wikimedia.org/wikipedia/commons/a/ac/Front_weights.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Compact 13HP walk-behind tiller for orchards, terraced farms, and small plots.', specs:{Power:'13 HP',Fuel:'Diesel',Width:'2.5 ft'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-happy-seeder', name:'10-Row Happy Seeder (Zero-Till)', category:'Seeding', price:1100, location:'Sangrur, Punjab', rating:4.9, trips:118, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Soja_sobre_Trigo.JPG/960px-Soja_sobre_Trigo.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Direct wheat sowing into standing paddy stubble without burning.', specs:{Rows:'10',Width:'7 ft',ReqHP:'50+ HP'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-pneumatic-planter', name:'4-Row Pneumatic Precision Planter', category:'Seeding', price:1300, location:'Nizamabad, Telangana', rating:4.8, trips:54, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Between_corn_rows.png/960px-Between_corn_rows.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Vacuum-metered single-seed planter for maize, cotton, and groundnut.', specs:{Rows:'4',Spacing:'Adjustable',Hopper:'4x25 kg'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-potato-planter', name:'2-Row Automatic Potato Planter', category:'Seeding', price:1250, location:'Agra, UP', rating:4.7, trips:79, img:'https://upload.wikimedia.org/wikipedia/commons/8/82/Planting_Potatoes.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Plants, fertilizes, and forms ridges in a single pass.', specs:{Rows:'2',Hopper:'300 kg',Capacity:'4 acre/day'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-paddy-transplanter', name:'4-Row Walk-Behind Paddy Transplanter', category:'Seeding', price:1500, location:'Raipur, Chhattisgarh', rating:4.8, trips:63, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Rice-planting-machine%2Ckatori-city%2Cjapan.JPG/960px-Rice-planting-machine%2Ckatori-city%2Cjapan.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Uniform mat-nursery rice transplanting; replaces 15 manual laborers.', specs:{Rows:'4',Spacing:'30 cm',Fuel:'Petrol'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-orchard-sprayer', name:'600L Air-Blast Orchard Sprayer', category:'Spraying', price:1350, location:'Shimla, HP', rating:4.9, trips:71, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Manns%27_superior_seeds_%2816202446998%29.jpg/960px-Manns%27_superior_seeds_%2816202446998%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'High-pressure mist blower for apple, mango, and pomegranate orchards.', specs:{Tank:'600 L',Throw:'10 m',Fan:'Axial'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-htp-sprayer', name:'Tractor Mounted HTP Power Sprayer', category:'Spraying', price:650, location:'Nagpur, MH', rating:4.6, trips:148, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Pesticides_application_02.jpg/960px-Pesticides_application_02.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'500L tank with dual 50m hose reels for tall crops and cotton fields.', specs:{Tank:'500 L',Pressure:'40 bar',Hose:'2x50 m'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-drone-16l', name:'Garuda Kisan Drone 16L Heavy Spray', category:'Drones', price:2800, location:'Warangal, Telangana', rating:5.0, trips:53, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/%E3%83%89%E3%83%AD%E3%83%BC%E3%83%B3_%2839570188311%29.jpg/960px-%E3%83%89%E3%83%AD%E3%83%BC%E3%83%B3_%2839570188311%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'16L autonomous obstacle-avoidance drone with 4 batteries & certified pilot.', specs:{Tank:'16 L',Coverage:'15 acre/day',Pilot:'Included'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-drone-mapping', name:'Multispectral Crop Health Mapping Drone', category:'Drones', price:3200, location:'Baramati, MH', rating:4.9, trips:29, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Agricultural_art.jpg/960px-Agricultural_art.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'NDVI & thermal imaging drone for early pest detection and yield mapping.', specs:{Sensor:'5-Band NDVI',Coverage:'100 acre/day',Report:'PDF+Map'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-round-baler', name:'Round Hay & Straw Baler', category:'Harvesting', price:2400, location:'Sirsa, Haryana', rating:4.8, trips:44, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Hay_Bales.jpg/960px-Hay_Bales.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'High-density round baler for wheat/paddy straw and fodder.', specs:{Bale:'25 kg',Output:'400 bale/day',PTO:'540 RPM'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-reaper-binder', name:'Self-Propelled Reaper Binder', category:'Harvesting', price:1900, location:'Sikar, Rajasthan', rating:4.7, trips:86, img:'https://upload.wikimedia.org/wikipedia/commons/5/59/Cutting_wheat_with_reaper_and_binder%2C_Pennsylvania%2C_U._S._A%2C_from_Robert_N._Dennis_collection_of_stereoscopic_views.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'Cuts and binds wheat, barley, and oats into neat bundles automatically.', specs:{Width:'4 ft',Capacity:'1 acre/hr',Fuel:'Diesel'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:true},
  {id:'eq-thresher', name:'Multi-Crop Tokri Model Thresher', category:'Harvesting', price:1400, location:'Bikaner, Rajasthan', rating:4.7, trips:122, img:'https://upload.wikimedia.org/wikipedia/commons/f/f2/Threshing-machine_Operated_by_a_Tractor_-_geograph.org.uk_-_227949.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'High-output thresher for wheat, gram, mustard, and soybean.', specs:{Output:'18 qtl/hr',ReqHP:'45+ HP',Safety:'Auto-Feed'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-chaff-cutter', name:'Tractor PTO Heavy Chaff Cutter', category:'Harvesting', price:500, location:'Anand, Gujarat', rating:4.6, trips:163, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Bradford_Industrial_Museum_013.jpg/960px-Bradford_Industrial_Museum_013.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Heavy-duty silage & green fodder cutter for dairy farms.', specs:{Output:'3 ton/hr',Blades:'4',PTO:'540 RPM'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-raingun', name:'Rain Gun Irrigation Kit (100ft Radius)', category:'Irrigation', price:450, location:'Kurnool, AP', rating:4.7, trips:115, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Impact_Sprinkler_Mechanism_2.jpg/960px-Impact_Sprinkler_Mechanism_2.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'360° gear-driven rain gun with tripod stand and 60m quick-couple pipe.', specs:{Radius:'30 m',Pressure:'3.5 bar',Pipe:'60 m'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-drip-reel', name:'Mobile Drip & Sprinkler Hose Reel', category:'Irrigation', price:600, location:'Jalgaon, MH', rating:4.8, trips:91, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Travelling_irrigation_sprinkler_2_2014-05-29.jpg/960px-Travelling_irrigation_sprinkler_2_2014-05-29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Portable 200m sprinkler hose reel with 12 brass impact sprinklers.', specs:{Length:'200 m',Nozzles:'12',Coverage:'2 acre/set'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-hydraulic-trolley', name:'5-Ton Hydraulic Tipping Trolley', category:'Haulage', price:800, location:'Moga, Punjab', rating:4.8, trips:204, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Ensiladora._Vilarromar%C3%ADs%2C_Oroso._20091025_0017.JPG/960px-Ensiladora._Vilarromar%C3%ADs%2C_Oroso._20091025_0017.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Heavy-duty single-axle hydraulic tipping trailer for grain & soil haulage.', specs:{Capacity:'5 Ton',Axle:'Single',Tipping:'Hydraulic'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-water-tanker', name:'3000L Tractor Water Tanker', category:'Haulage', price:550, location:'Solapur, MH', rating:4.6, trips:139, img:'https://upload.wikimedia.org/wikipedia/commons/e/e6/Damping_down_the_base_layers%2C_Crowland_-_geograph.org.uk_-_1360772.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', desc:'3000-liter galvanized water bowser with gravity valve and pump.', specs:{Volume:'3000 L',Axle:'Single',Material:'GI Steel'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-post-hole', name:'Tractor Post-Hole Digger (Auger)', category:'Tillage', price:700, location:'Vellore, TN', rating:4.7, trips:82, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Ferguson_post_hole_auger_-_3342.jpg/960px-Ferguson_post_hole_auger_-_3342.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'PTO-driven earth auger for fencing poles and orchard pit digging.', specs:{Bit:'12 & 18 in',Depth:'3.5 ft',PTO:'540 RPM'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-mulcher', name:'6ft Heavy-Duty Tractor Mulcher', category:'Tillage', price:1150, location:'Karnal, Haryana', rating:4.8, trips:69, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Bermmaaier.jpg/960px-Bermmaaier.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Shreds paddy straw and cotton stalks into fine mulch.', specs:{Width:'6 ft',Blades:'28 Y-Type',ReqHP:'50+ HP'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-straw-chopper', name:'Paddy Straw Chopper-Cum-Spreader', category:'Harvesting', price:1300, location:'Ferozepur, Punjab', rating:4.8, trips:77, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Claas_Lexion_combine_straw_chopper_-_IMG_4727.jpg/960px-Claas_Lexion_combine_straw_chopper_-_IMG_4727.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Chops and evenly spreads paddy residue for direct seeding.', specs:{Width:'7 ft',Capacity:'1.5 acre/hr',ReqHP:'50+ HP'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false},
  {id:'eq-mini-tractor', name:'Mahindra JIVO 245 DI – 24HP Mini Tractor', category:'Tractors', price:950, location:'Satara, MH', rating:4.8, trips:147, img:'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Port_Orchard_-_Peninsula_Feed_%26_Power_Equipment_01.jpg/960px-Port_Orchard_-_Peninsula_Feed_%26_Power_Equipment_01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', desc:'Compact 4WD vineyard & inter-cultivation tractor with narrow track width.', specs:{Power:'24 HP',Drive:'4WD',Width:'3.6 ft'}, ownerEmail:'renter@agrirent.com', status:'Available', operatorIncluded:false}
];

function readJSON(k, fb){ try{ const v = localStorage.getItem(k); return v? JSON.parse(v): fb }catch{ return fb } }
function writeJSON(k,v){ localStorage.setItem(k, JSON.stringify(v)) }

function normalizeRole(role){
  const r = String(role || '').trim().toLowerCase();
  if(r === 'renter' || r === 'equipment owner' || r === 'owner') return 'Renter';
  return 'Farmer';
}
function isRenter(u){ return Boolean(u && normalizeRole(u.role) === 'Renter'); }
function portalUrl(u){ return isRenter(u) ? 'renter-portal.html' : 'farmer-portal.html'; }

function apiBase(){ try{ return (window.AGRI_CONFIG?.API_BASE || localStorage.getItem('agrirent_api_base') || '').replace(/\/$/,''); }catch{ return ''; } }
const apiToken = {
  get(){ return localStorage.getItem('agrirent_api_token') || null; },
  set(t){ t ? localStorage.setItem('agrirent_api_token', t) : localStorage.removeItem('agrirent_api_token'); }
};
async function apiFetch(path, opts={}){
  const base = apiBase(); if(!base) throw new Error('no-api');
  const headers = { 'Content-Type':'application/json', ...(opts.headers||{}) };
  const tok = apiToken.get(); if(tok) headers.Authorization = 'Bearer '+tok;
  const ctrl = new AbortController(); const timer = setTimeout(()=>ctrl.abort(), 25000);
  try{
    const r = await fetch(base+path, {...opts, headers, signal:ctrl.signal});
    const data = await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(data.error || ('HTTP '+r.status));
    return data;
  } finally { clearTimeout(timer); }
}
async function backendEquipment(){
  try{ const d = await apiFetch('/api/equipment'); if(d.equipment?.length){ writeJSON('agrirent_api_equip', d.equipment); return d.equipment; } }catch{}
  return null;
}

async function sha256(text){
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('agrirent$'+text));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

function getUsers(){ return readJSON(LS_USERS, []); }
function getSession(){ return readJSON(LS_SESSION, null); }
function setSession(s){ s? localStorage.setItem(LS_SESSION, JSON.stringify(s)) : localStorage.removeItem(LS_SESSION); }
function currentUser(){
  const s = getSession(); if(!s) return null;
  const u = getUsers().find(x=>x.email===s.email);
  if(u) return {...u, role: normalizeRole(u.role)};
  return s.user ? {...s.user, role: normalizeRole(s.user.role)} : null;
}

function requireAuth(expectedRole){
  const u = currentUser();
  if(!u){ location.replace('signup.html'); return null; }
  if(expectedRole === 'farmer' && isRenter(u)){ location.replace('renter-portal.html'); return null; }
  if(expectedRole === 'renter' && !isRenter(u)){ location.replace('farmer-portal.html'); return null; }
  return u;
}

function upsertLocalUser(userObj, passHash=null){
  const users = getUsers();
  const idx = users.findIndex(u=>u.email===userObj.email);
  const record = {...userObj, role: normalizeRole(userObj.role), passHash: passHash || (idx>=0 ? users[idx].passHash : null)};
  if(idx>=0) users[idx] = {...users[idx], ...record};
  else users.push({...record, createdAt: new Date().toISOString()});
  writeJSON(LS_USERS, users);
}

async function signup({name,email,phone,role,password,location=''}){
  email = email.trim().toLowerCase();
  const normRole = normalizeRole(role);
  const displayName = String(name || email.split('@')[0] || 'AgriRent User').trim();
  const h = await sha256(password);
  let apiSucceeded = false;
  try{
    const d = await apiFetch('/api/auth/signup', {method:'POST', body:JSON.stringify({name:displayName, email, phone:phone||'', role:normRole, password, location})});
    upsertLocalUser(d.user, h);
    apiSucceeded = true;
    return d.user;
  }catch(e){
    const msg = String(e.message||'').toLowerCase();
    if(e.message!=='no-api' && !msg.includes('fetch') && !msg.includes('abort') && !e.message.includes('HTTP 5')) throw e;
  }
  if(!apiSucceeded){
    const users = getUsers();
    if(users.some(u=>u.email===email)) throw new Error('An account with this email already exists. Please login.');
    const userObj = {name:displayName, email, phone:(phone||'').trim(), role:normRole, authProvider:'local', location};
    upsertLocalUser(userObj, h);
    return userObj;
  }
}

async function googleSignup({name, email, role}){
  email = email.trim().toLowerCase();
  const normRole = normalizeRole(role);
  const displayName = String(name || email.split('@')[0] || 'Google User').trim();
  try{
    const d = await apiFetch('/api/auth/google', {method:'POST', body:JSON.stringify({email, name:displayName, role:normRole, mode:'signup'})});
    upsertLocalUser({...d.user, authProvider:'google'});
    return d;
  }catch(e){
    const msg = String(e.message||'').toLowerCase();
    if(e.message!=='no-api' && !msg.includes('fetch') && !msg.includes('abort')) throw e;
  }
  const users = getUsers();
  const existing = users.find(u=>u.email===email);
  if(existing) return {ok:true, alreadyExists:true, user:existing};
  const userObj = {name:displayName, email, phone:'', role:normRole, authProvider:'google'};
  upsertLocalUser(userObj);
  return {ok:true, user:userObj};
}

async function googleLogin({email}){
  email = email.trim().toLowerCase();
  try{
    const d = await apiFetch('/api/auth/google', {method:'POST', body:JSON.stringify({email, mode:'login'})});
    apiToken.set(d.token);
    upsertLocalUser({...d.user, authProvider:'google'});
    setSession({email:d.user.email, user:d.user, ts:Date.now(), via:'google'});
    return {...d.user, role: normalizeRole(d.user.role)};
  }catch(e){
    const msg = String(e.message||'').toLowerCase();
    if(e.message!=='no-api' && !msg.includes('fetch') && !msg.includes('abort')) throw e;
  }
  const u = getUsers().find(x=>x.email===email);
  if(!u) throw new Error('No account found for this Google email. Please sign up first.');
  setSession({email:u.email, user:u, ts:Date.now(), via:'google'});
  return {...u, role: normalizeRole(u.role)};
}

async function login(email,password){
  email = email.trim().toLowerCase();
  try{
    const d = await apiFetch('/api/auth/login', {method:'POST', body:JSON.stringify({email, password})});
    apiToken.set(d.token);
    const h = await sha256(password);
    upsertLocalUser(d.user, h);
    setSession({email:d.user.email, user:d.user, ts:Date.now(), via:'api'});
    return {...d.user, role: normalizeRole(d.user.role)};
  }catch(e){
    const msg = String(e.message||'');
    if(msg.includes('Invalid') || msg.includes('Google') || msg.includes('already')) throw e;
  }
  const users = getUsers();
  const u = users.find(x=>x.email===email);
  if(!u) throw new Error('No account found for this email. Please sign up first.');
  if(u.authProvider === 'google' && !u.passHash) throw new Error('This account was created with Google. Please click "Login with Google".');
  if(u.demoPass && !u.passHash){
    if(password !== u.demoPass) throw new Error('Incorrect password.');
    u.passHash = await sha256(password); delete u.demoPass; writeJSON(LS_USERS, users);
  } else {
    const h = await sha256(password);
    if(h !== u.passHash) throw new Error('Incorrect password.');
  }
  setSession({email, user:u, ts:Date.now()});
  return {...u, role: normalizeRole(u.role)};
}

async function updateProfile(fields){
  const u = currentUser(); if(!u) return null;
  try{
    const d = await apiFetch('/api/auth/profile', {method:'PATCH', body:JSON.stringify(fields)});
    upsertLocalUser(d.user);
    setSession({...getSession(), user:d.user});
    return d.user;
  }catch{
    const updated = {...u, ...fields};
    upsertLocalUser(updated);
    setSession({...getSession(), user:updated});
    return updated;
  }
}

function logout(){ setSession(null); apiToken.set(null); location.href='login.html'; }

function allEquipment(){
  const custom = readJSON(LS_CUSTOM_EQUIP, []);
  const baseMap = new Map(BASE_EQUIPMENT.map(e=>[e.id, e]));
  const apiEq = readJSON('agrirent_api_equip', []).map(e=>{
    const b = baseMap.get(e.id);
    return b ? {...e, img: b.img} : e;
  });
  const seen = new Set([...custom, ...apiEq].map(e=>e.id));
  const base = BASE_EQUIPMENT.filter(e=>!seen.has(e.id));
  return [...custom, ...apiEq, ...base];
}
async function refreshEquipmentFromAPI(){ await backendEquipment(); return allEquipment(); }
function getEquipment(id){ return allEquipment().find(e=>e.id===id); }

function getBookings(){ return readJSON(LS_BOOKINGS, []); }
function myBookings(){
  const u = currentUser(); if(!u) return [];
  return getBookings().filter(b=>b.email===u.email).sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
}
async function createBooking({equipId, from, to, days, total, address, payMethod='cod', payStatus='pending', txnId=null}){
  const u = currentUser(); if(!u) throw new Error('Please login to book.');
  const all = getBookings();
  const eq = getEquipment(equipId);
  const booking = {
    id:'BK'+Date.now().toString().slice(-7), email:u.email, name:u.name, equipId,
    equipName:eq?eq.name:'Equipment', price:eq?eq.price:0, from, to, days, total, address,
    payMethod, payStatus, txnId, ownerEmail: eq?.ownerEmail || 'renter@agrirent.com',
    status:'pending', createdAt:new Date().toISOString()
  };
  all.push(booking); writeJSON(LS_BOOKINGS, all);
  try{
    await apiFetch('/api/bookings',{
      method:'POST',
      body:JSON.stringify({
        id:booking.id, equipId, equipName:booking.equipName, price:booking.price,
        ownerEmail:booking.ownerEmail, from, to, days, total, address, payMethod, payStatus, txnId
      })
    });
  }catch{}
  return booking;
}
async function myBookingsAsync(){
  try{ const d = await apiFetch('/api/bookings'); if(Array.isArray(d.bookings)) return d.bookings; }catch{}
  return myBookings();
}
async function renterBookingsAsync(){
  try{ const d = await apiFetch('/api/renter/bookings'); if(Array.isArray(d.bookings)) return d.bookings; }catch{}
  const u = currentUser(); if(!u) return [];
  const myEqIds = new Set(allEquipment().filter(e=>e.ownerEmail===u.email || e.ownerEmail==='renter@agrirent.com').map(e=>e.id));
  return getBookings().filter(b=>b.ownerEmail===u.email || b.ownerEmail==='renter@agrirent.com' || myEqIds.has(b.equipId));
}

/* ---------- Wishlist ---------- */
function getLocalWishlist(){ const u = currentUser(); if(!u) return []; return (readJSON(LS_WISHLIST, {})[u.email]) || []; }
async function getWishlistAsync(){
  try{
    const d = await apiFetch('/api/wishlist');
    if(Array.isArray(d.items)){
      const u = currentUser(); if(u){ const all = readJSON(LS_WISHLIST, {}); all[u.email] = d.items; writeJSON(LS_WISHLIST, all); }
      return d.items;
    }
  }catch{}
  return getLocalWishlist();
}
async function toggleWishlist(equipId){
  const u = currentUser(); if(!u) return [];
  try{
    const d = await apiFetch('/api/wishlist/toggle', {method:'POST', body:JSON.stringify({equipId})});
    const all = readJSON(LS_WISHLIST, {}); all[u.email] = d.items; writeJSON(LS_WISHLIST, all);
    return d.items;
  }catch{
    const all = readJSON(LS_WISHLIST, {}); const list = all[u.email] || [];
    const idx = list.indexOf(equipId); if(idx>=0) list.splice(idx,1); else list.push(equipId);
    all[u.email] = list; writeJSON(LS_WISHLIST, all); return list;
  }
}

/* ---------- Notifications & Messages ---------- */
async function fetchNotifications(){
  try{ const d = await apiFetch('/api/notifications'); return d.notifications || []; }catch{ return []; }
}
async function markNotificationsRead(){
  try{ await apiFetch('/api/notifications/read', {method:'POST'}); }catch{}
}
async function fetchMessages(){
  try{ const d = await apiFetch('/api/messages'); return d.messages || []; }catch{ return readJSON(LS_MSGS, []); }
}
async function sendMessage({toEmail, equipId, equipName, body}){
  const u = currentUser(); if(!u) throw new Error('Login required');
  try{ await apiFetch('/api/messages', {method:'POST', body:JSON.stringify({toEmail, equipId, equipName, body})}); return true; }
  catch{
    const msgs = readJSON(LS_MSGS, []);
    msgs.unshift({id:Date.now(), from_email:u.email, from_name:u.name, to_email:toEmail, equip_id:equipId, equip_name:equipName, body, created_at:new Date().toISOString()});
    writeJSON(LS_MSGS, msgs); return true;
  }
}

/* ---------- SVG Charts (zero external deps, crisp responsive) ---------- */
function svgBarChart(items, color='#1f6a47'){
  if(!items.length) return '';
  const max = Math.max(...items.map(i=>i.value), 1);
  const w = Math.max(420, items.length * 64), h = 190, padB = 28, padT = 24;
  const bw = 34;
  const bars = items.map((it, idx)=>{
    const x = 24 + idx * ((w - 40)/items.length);
    const barH = Math.max(6, Math.round(((it.value / max) * (h - padB - padT))));
    const y = h - padB - barH;
    return `<g>
      <rect x="${x}" y="${y}" width="${bw}" height="${barH}" rx="8" fill="${it.highlight ? '#f59e0b' : color}" opacity="0.92">
        <title>${it.label}: ${money(it.value)}</title>
      </rect>
      <text x="${x + bw/2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="#164a32">${it.short || money(it.value)}</text>
      <text x="${x + bw/2}" y="${h - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#5a6e62">${it.label}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">
    <line x1="12" y1="${h-padB}" x2="${w-12}" y2="${h-padB}" stroke="#e0ebe4" stroke-width="1.5"/>
    ${bars}
  </svg>`;
}

function svgSparkline(arr, up=true){
  if(!arr || !arr.length) return '';
  const min = Math.min(...arr), max = Math.max(...arr), span = (max-min)||1;
  const w=86, h=26;
  const pts = arr.map((v,i)=>`${Math.round((i/(arr.length-1))*w)},${Math.round(h - 4 - ((v-min)/span)*(h-8))}`).join(' ');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${up?'#1f6a47':'#dc2626'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
}

/* ---------- UI helpers ---------- */
function toast(msg){
  let t = document.querySelector('.toast');
  if(!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  const d=document.createElement('div'); d.textContent=msg; t.appendChild(d);
  setTimeout(()=>d.remove(), 3400);
}
function money(n){ return '₹'+Number(n||0).toLocaleString('en-IN'); }
function imgFallback(el){ el.onerror=null; el.src=FALLBACK_IMG; }

function langSwitcher(){
  const l = (window.getLang? getLang() : 'en');
  return `<span class="lang-switch" style="display:inline-flex;background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:3px;gap:2px">
    ${['en','hi'].map(c=>`<button class="lang-btn btn-sm" data-lang="${c}" onclick="setLang('${c}')" style="border:0;background:${l===c?'var(--green-800)':'transparent'};color:${l===c?'#fff':'var(--green-900)'};border-radius:999px;padding:5px 9px;font-weight:800;cursor:pointer;font-size:12px">${c==='en'?'EN':'हिं'}</button>`).join('')}
  </span>`;
}

function renderNotificationBell(containerId='notifMount'){
  const el = document.getElementById(containerId);
  if(!el) return;
  el.innerHTML = `<div class="notif-wrap">
    <button class="notif-btn" id="notifToggleBtn" title="Notifications">🔔<span class="notif-dot" id="notifCnt" style="display:none">0</span></button>
    <div class="notif-pop" id="notifPop">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <b>Notifications</b>
        <button class="btn btn-ghost btn-sm" style="padding:4px 9px;font-size:11.5px" onclick="window.readAllNotifs()">Mark read</button>
      </div>
      <div id="notifList" style="max-height:280px;overflow-y:auto"></div>
    </div>
  </div>`;
  const pop = document.getElementById('notifPop');
  document.getElementById('notifToggleBtn').onclick = async (e)=>{
    e.stopPropagation();
    pop.classList.toggle('open');
    if(pop.classList.contains('open')) await refreshNotifs();
  };
  document.addEventListener('click', e=>{ if(!el.contains(e.target)) pop.classList.remove('open'); });
  refreshNotifs();
}

async function refreshNotifs(){
  const list = await fetchNotifications();
  const unread = list.filter(n=>!n.is_read).length;
  const dot = document.getElementById('notifCnt');
  if(dot){ dot.style.display = unread ? 'grid' : 'none'; dot.textContent = unread; }
  const box = document.getElementById('notifList');
  if(box){
    box.innerHTML = list.length ? list.map(n=>`<div class="notif-item ${n.is_read?'':'unread'}"><b>${n.title}</b><div class="hint">${n.body}</div></div>`).join('') : '<p class="hint" style="margin:10px 0">No notifications yet.</p>';
  }
}
window.readAllNotifs = async ()=>{ await markNotificationsRead(); await refreshNotifs(); toast('Notifications marked as read'); };

function renderNavbar(active=''){
  const u = currentUser();
  const navLinks = document.querySelector('.nav-links');
  const brandLink = document.querySelector('.brand');
  const right = document.getElementById('navRight');

  if(u){
    const renter = isRenter(u);
    if(brandLink) brandLink.href = portalUrl(u);
    if(navLinks){
      if(renter){
        navLinks.innerHTML = `
          <a data-nav="renter" href="renter-portal.html" data-i18n="nav_renter_portal">Renter Portal</a>
          <a data-nav="fleet" href="renter-portal.html#fleet" data-i18n="nav_my_fleet">My Fleet</a>
          <a data-nav="requests" href="renter-portal.html#requests" data-i18n="nav_requests">Booking Requests</a>
          <a data-nav="list" href="list-equipment.html" data-i18n="nav_add_eq">+ Add Equipment</a>`;
      } else {
        navLinks.innerHTML = `
          <a data-nav="farmer" href="farmer-portal.html" data-i18n="nav_farmer_portal">Farmer Portal</a>
          <a data-nav="browse" href="browse.html" data-i18n="nav_browse">Browse Equipment</a>
          <a data-nav="agri" href="farmer-portal.html#agri-tools" data-i18n="nav_agri_tools">Mandi & Tools</a>
          <a data-nav="bookings" href="farmer-portal.html#bookings" data-i18n="nav_my_bookings">My Bookings</a>`;
      }
    }
    if(right){
      const initials = (u.name||'U').split(' ').map(s=>s[0]).slice(0,2).join('').toUpperCase();
      const rolePill = renter ? `<span class="role-badge renter">🚜 Renter</span>` : `<span class="role-badge farmer">🌾 Farmer</span>`;
      right.innerHTML = `${langSwitcher()}${rolePill}<span class="avatar" title="${u.name}">${initials}</span><button class="btn btn-dark btn-sm" onclick="logout()" data-i18n="logout">Logout</button>`;
    }
  } else {
    if(brandLink) brandLink.href = 'signup.html';
    if(navLinks) navLinks.innerHTML = '';
    if(right){
      right.innerHTML = `${langSwitcher()}<a class="btn btn-ghost btn-sm" href="login.html" data-i18n="login">Login</a><a class="btn btn-primary btn-sm" href="signup.html" data-i18n="signup_free">Sign up</a>`;
    }
  }
  document.querySelectorAll('.nav-links a').forEach(a=>{ if(a.dataset.nav===active) a.classList.add('active'); });
  if(window.applyI18n) applyI18n();
  try{ backendEquipment().catch(()=>{}); }catch{}
}

function equipmentCard(e, opts={}){
  const wished = (opts.wishlist||[]).includes(e.id);
  const showWish = opts.showWishlist !== false && currentUser() && !isRenter(currentUser());
  const statusTag = e.status && e.status !== 'Available' ? `<span class="light">${e.status}</span>` : '';
  return `
  <article class="card">
    <div class="card-img">
      <img src="${e.img||FALLBACK_IMG}" alt="${e.name}" loading="lazy" onerror="imgFallback(this)">
      <div class="badge"><span>${e.category}</span><span class="light">★ ${e.rating}</span>${statusTag}</div>
      ${showWish ? `<button class="wish-btn ${wished?'on':''}" title="Save equipment" onclick="event.preventDefault();window.onToggleWish&&window.onToggleWish('${e.id}',this)">${wished?'❤️':'🤍'}</button>` : ''}
    </div>
    <div class="card-body">
      <h3>${e.name}</h3>
      <div class="meta"><span>📍 ${e.location}</span><span>• ${e.trips||0} rentals</span>${e.operatorIncluded?'<span>• 👨‍🌾 Operator</span>':''}</div>
      <div class="price-row">
        <div class="price"><b>${money(e.price)}</b> <small>/ day</small></div>
        <a class="btn btn-primary btn-sm" href="detail.html?id=${e.id}" data-i18n="book_now">Rent now →</a>
      </div>
    </div>
  </article>`;
}

window.imgFallback = imgFallback; window.logout = logout;
