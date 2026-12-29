"""Datos de contacto y rubro de cada negocio -> data/negocios.json, en el mismo orden que data/lugares.json.
Correr despues de preparar.py. Fuente: fuentes/place.parquet (Overture Maps, datos abiertos).
Lo que ofrece cada uno sale de su rubro y de palabras de su propio nombre (CHIPS); nada se inventa.
Los rubros mal puestos por la fuente se corrigen en RUBRO_DE (por nombre)."""
import json,re,math,unicodedata,pathlib,collections,pyarrow.parquet as pq
from idiomas import N as OTROS,mas
R=pathlib.Path(__file__).parent.parent;KX=111320*math.cos(math.radians(33.0065));KY=110900
# rubro de la fuente (uno o varios) | es | he | en (ruso y frances: idiomas.py). En data/negocios.json el orden es es, he, en, ru, fr
RUB='''beauty_salon,personal_or_beauty_service|Salón de belleza|מכון יופי|Beauty salon
hair_salon|Peluquería|מספרה|Hair salon
barber|Barbería|ברברשופ|Barber shop
nail_salon|Manicura y uñas|מניקור וציפורניים|Nail salon
cosmetica,skin_care_and_makeup|Cosmética y cuidado de la piel|קוסמטיקה וטיפוח העור|Skin care and cosmetics
maquillaje|Maquillaje y peinados|איפור ותסרוקות|Make-up and hairstyling
estetica|Clínica estética|קליניקה אסתטית|Aesthetic clinic
hair_removal,laser_hair_removal|Depilación|הסרת שיער|Hair removal
tanning_salon|Bronceado y belleza|שיזוף ויופי|Tanning and beauty
cosmetology_school|Escuela de belleza y barbería|אקדמיה למקצועות היופי|Beauty and barber school
spa|Spa|ספא|Spa
masajes|Masajes|עיסויים|Massage
restaurant,mediterranean_restaurant,buffet_restaurant,breakfast_and_brunch_restaurant|Restaurante|מסעדה|Restaurant
cafe,coffee_shop|Cafetería|בית קפה|Café
fast_food_restaurant|Comida rápida|אוכל מהיר|Fast food
burger_restaurant|Hamburguesería|המבורגרים|Burger place
pizza_restaurant|Pizzería|פיצרייה|Pizzeria
falafel|Falafel|פלאפל|Falafel
hummus|Humus|חומוסייה|Hummus place
middle_eastern_restaurant|Comida de Medio Oriente|אוכל מזרחי|Middle Eastern food
turkish_restaurant|Restaurante turco|מסעדה טורקית|Turkish restaurant
steakhouse,bar_and_grill_restaurant|Parrilla|גריל ובשרים|Grill house
sushi_restaurant,japanese_restaurant|Sushi y comida japonesa|סושי ואוכל יפני|Sushi and Japanese food
asian_restaurant|Comida asiática|אוכל אסייתי|Asian food
thai_restaurant|Comida tailandesa|אוכל תאילנדי|Thai food
diner|Restaurante informal|דיינר|Diner
bar|Bar|בר|Bar
bakery|Panadería y pastelería|מאפייה וקונדיטוריה|Bakery and pastry shop
dessert_shop|Dulces y postres|מתוקים וקינוחים|Sweets and desserts
ice_cream_shop|Heladería|גלידרייה|Ice cream shop
candy_store|Golosinas|ממתקים|Sweet shop
chocolatier|Chocolatería|שוקולד בעבודת יד|Chocolatier
smoothie_juice_bar|Jugos y batidos|מיצים ושייקים|Juice and smoothie bar
grocery_store,food_and_beverage_store|Alimentos y almacén|מכולת ומזון|Grocery store
supermercado|Supermercado|סופרמרקט|Supermarket
convenience_store|Minimercado|מינימרקט|Convenience store
delicatessen|Fiambrería y delicatessen|מעדנייה|Delicatessen
butcher_shop,meat_wholesaler|Carnicería|אטליז|Butcher
pescaderia|Pescadería|דגים|Fishmonger
produce_store|Frutas y verduras|פירות וירקות|Fruit and vegetables
naturista|Tienda de productos naturales|חנות טבע|Health food shop
frutos_secos|Frutos secos y semillas|פיצוחים|Nuts and seeds
liquor_store|Vinos y bebidas alcohólicas|יין ואלכוהול|Wine and liquor
hookah_bar,tobacco_shop|Narguiles y tabaco|נרגילות וטבק|Hookahs and tobacco
hotel|Hotel|מלון|Hotel
holiday_rental_home,lodging|Alojamiento por días|דירות נופש ואירוח|Holiday rental
beach_resort|Complejo de playa|כפר נופש בחוף|Beach resort
dental_clinic,general_dentistry,teeth_whitening|Dentista|מרפאת שיניים|Dentist
pharmacy|Farmacia|בית מרקחת|Pharmacy
perfumeria|Farmacia y perfumería|פארם|Drugstore
doctors_office,health_care,hospital,outpatient_care_facility|Centro médico|מרפאה|Medical clinic
caja_salud|Caja de salud (kupat jolim)|קופת חולים|Health fund clinic
urgencias|Urgencias médicas|רפואה דחופה|Urgent care
ambulance_or_ems_service|Ambulancias|אמבולנסים|Ambulance service
physical_therapy|Fisioterapia y rehabilitación|פיזיותרפיה ושיקום|Physiotherapy
hidroterapia|Natación e hidroterapia|שחייה וטיפול במים|Swimming and hydrotherapy
naturopathic_medicine|Hierbas y medicina natural|צמחי מרפא ורפואה טבעית|Herbal and natural medicine
terapias|Terapias y desarrollo|טיפול והתפתחות|Therapy centre
life_coach|Coaching personal|אימון אישי|Life coaching
espiritual|Consejería espiritual|ייעוץ רוחני|Spiritual advice
optometry,eyewear_store|Óptica|אופטיקה|Optician
hearing_aid_store|Audición y audífonos|מכון שמיעה|Hearing centre
ortopedia|Plantillas y calzado cómodo|מדרסים ונעלי נוחות|Insoles and comfort shoes
retirement_home|Hogar de mayores|בית אבות ודיור מוגן|Home for the elderly
veterinarian,animal_or_pet_service|Veterinaria|מרפאה וטרינרית|Vet
pet_store|Tienda de mascotas|חנות לבעלי חיים|Pet shop
pet_groomer|Peluquería canina|מספרת כלבים|Dog grooming
gym|Gimnasio|חדר כושר|Gym
estudio_fitness,sport_or_fitness_facility|Entrenamiento y fitness|סטודיו לכושר|Fitness studio
pilates_studio|Pilates|פילאטיס|Pilates
yoga_studio|Yoga|יוגה|Yoga
dance_studio|Danza|מחול|Dance
martial_arts_club,sport_league|Artes marciales|אומנויות לחימה|Martial arts
swimming_pool,pool_cleaning|Piscina|בריכה|Swimming pool
country|Club deportivo y piscina|קאנטרי קלאב|Country club
tenis|Club de tenis|מועדון טניס|Tennis club
surf_store,surf|Surf|גלישה|Surfing
scuba_diving_center|Buceo|צלילה|Diving
nautica,boat_service|Actividades y servicios náuticos|ספורט ימי ושירותי ים|Water sports and boats
clothing_store,fashion_and_apparel_store|Ropa|בגדים|Clothing
womens_clothing_store|Ropa de mujer|בגדי נשים|Women's clothing
mens_clothing_store|Ropa de hombre|בגדי גברים|Men's clothing
segunda_mano|Ropa de segunda mano|יד שנייה|Second-hand clothing
lingerie_store|Lencería|הלבשה תחתונה|Lingerie
sportswear_store|Ropa y calzado deportivo|בגדי ונעלי ספורט|Sportswear
bridal_shop|Novias y vestidos de fiesta|כלות ושמלות ערב|Bridal and evening wear
shoe_store|Zapatería|נעליים|Shoe shop
jewelry_store,jewelry_and_watches_manufacturer|Joyería|תכשיטים|Jewellery
flowers_and_gifts_store|Flores y regalos|פרחים ומתנות|Flowers and gifts
regalos|Regalos|מתנות|Gifts
shopping_mall|Centro comercial|קניון|Shopping mall
department_store|Tienda departamental|כלבו|Department store
home_goods_store|Artículos para el hogar|מוצרים לבית|Homeware
furniture_store|Muebles|רהיטים|Furniture
mattress_store|Colchones y ropa de cama|מזרנים ומצעים|Mattresses and bedding
lighting_store|Iluminación|תאורה|Lighting
fabric_store,sewing_and_alterations|Telas, lanas y costura|בדים, צמר ותפירה|Fabrics, wool and sewing
t_shirt_printing_service|Bordado y estampado|רקמה והדפסה|Embroidery and printing
electronics_store|Electrónica|אלקטרוניקה|Electronics
appliance_store|Electrodomésticos|מוצרי חשמל|Home appliances
computer_store|Computadoras|מחשבים|Computers
mobile_phone_store,it_service_and_computer_repair|Celulares y reparación|סלולר ותיקונים|Mobile phones and repairs
bookstore|Librería|חנות ספרים|Bookshop
toy_store|Juguetes|צעצועים|Toys
judaica|Artículos de judaísmo|תשמישי קדושה ויודאיקה|Judaica
music_store,musical_instrument_store|Instrumentos musicales|כלי נגינה|Musical instruments
bebes|Artículos para bebés|מוצרים לתינוקות|Baby products
campamento|Equipo militar y de excursión|ציוד לחייל ולמטייל|Army and hiking gear
manualidades,arts_crafts_and_hobby_store|Arte y manualidades|יצירה ואומנות|Arts and crafts
bike_store|Bicicletas|אופניים|Bicycles
motorcycle_repair|Motos|אופנועים|Motorcycles
hardware_store,building_supply_store|Ferretería y materiales|חומרי בניין וכלי עבודה|Hardware and building supplies
plomeria|Calentadores solares y plomería|דודי שמש ואינסטלציה|Solar heaters and plumbing
riego|Riego, jardín y hogar|השקיה, גינה ובית|Irrigation, garden and home
nursery_and_gardening_store|Vivero|משתלה|Plant nursery
carpenter|Carpintería|נגרייה|Carpentry
cocinas|Cocinas a medida|מטבחים|Fitted kitchens
interiores|Arquitectura y diseño de interiores|אדריכלות ועיצוב פנים|Architecture and interior design
vidrio|Reparación de tablas de surf|תיקון גלשנים|Surfboard repair
incendio|Detección y extinción de incendios|גילוי וכיבוי אש|Fire detection and suppression
home_security|Sistemas de seguridad|מערכות אבטחה|Security systems
afilado|Afilado de cuchillos y tijeras|השחזת סכינים ומספריים|Knife and scissor sharpening
automotive_repair|Taller mecánico|מוסך|Car repair
aire_auto|Aire acondicionado para autos|מיזוג אוויר לרכב|Car air conditioning
auto_parts_store|Repuestos y accesorios para autos|חלפים ואביזרים לרכב|Car parts and accessories
tire_dealer_and_repair|Neumáticos|צמיגים|Tyres
auto_detailing|Lavado de autos|שטיפת רכב|Car wash
car_rental_service|Alquiler de autos|השכרת רכב|Car rental
leasing|Leasing y financiación de autos|ליסינג ומימון רכב|Car leasing and finance
caravanas|Casas rodantes a medida|קרוואנים בהתאמה אישית|Custom caravans
taxi_service|Taxis|מוניות|Taxis
gas_station|Gasolinera|תחנת דלק|Petrol station
bank,bank_or_credit_union|Banco|בנק|Bank
money_transfer_service|Servicios financieros y giros|שירותים פיננסיים|Financial services
mortgage_broker|Asesoría hipotecaria|ייעוץ משכנתאות|Mortgage advice
insurance_agency|Seguros|ביטוח|Insurance
accountant|Contador|רואה חשבון|Accountant
attorney_or_law_firm,legal_service|Abogados|עורכי דין|Lawyers
divorce_and_family_law|Abogados de familia|עורכי דין לענייני משפחה|Family lawyers
personal_injury_law|Abogados de daños personales|עורכי דין לנזקי גוף|Personal injury lawyers
employment_law|Abogados laborales|עורכי דין לדיני עבודה|Employment lawyers
real_estate_agent,real_estate_service|Inmobiliaria|תיווך נדל"ן|Estate agent
investing|Desarrollo inmobiliario|יזמות נדל"ן|Property development
personal|Personal y recursos humanos|השמה וכוח אדם|Staffing agency
limpieza|Limpieza y personal|ניקיון וכוח אדם|Cleaning and staffing
fotografia,event_photography_service|Fotografía|צילום|Photography
music_production|Estudio de música|אולפן מוזיקה|Music studio
music_school|Conservatorio de música|קונסרבטוריון|Music school
party_and_event_planning,event_venue|Eventos y fiestas|אירועים ושמחות|Events and parties
tattoo_and_piercing|Tatuajes y piercing|קעקועים ופירסינג|Tattoos and piercing
art_gallery|Arte y galería|אומנות וגלריה|Art gallery
cine|Cine|קולנוע|Cinema
cultural_center,auditorium|Centro cultural|מרכז תרבות|Cultural centre
library|Biblioteca|ספרייה|Library
museo|Museo|מוזיאון|Museum
memorial|Memoria y homenaje a los caídos|הנצחה ומורשת|Memorial centre
billar|Billar y bar|סנוקר ובר|Snooker and bar
circus_venue|Circo|קרקס|Circus
community_center,social_or_community_service|Centro comunitario|מרכז קהילתי|Community centre
jovenes,youth_organization|Juventud|נוער וצעירים|Youth centre
jabad|Beit Jabad|בית חב"ד|Chabad House
beneficencia,charity_organization|Asociación de ayuda|עמותה|Charity
sindicato|Sindicato|הסתדרות העובדים|Trade union
specialty_school|Centro de absorción|מרכז קליטה|Absorption centre
jewish_place_of_worship,religious_organization|Sinagoga|בית כנסת|Synagogue
yeshiva|Yeshivá|ישיבה|Yeshiva
school,elementary_school,high_school|Escuela|בית ספר|School
preschool,day_care_preschool|Jardín de infantes|גן ילדים ופעוטון|Nursery
ulpan|Clases de hebreo (ulpán)|אולפן לעברית|Hebrew classes (ulpan)
apoyo|Apoyo escolar|מרכז למידה|Learning centre
investigacion,educational_research_institute|Centro de emprendimiento|מרכז יזמות|Entrepreneurship centre
park|Parque|פארק|Park
botanical_garden|Jardín botánico|גן בוטני|Botanical garden
beach|Playa|חוף|Beach
bar_playa|Bar de playa|בר חוף|Beach bar
marina|Marina|מרינה|Marina
rambla|Rambla|טיילת|Promenade
muelle,historic_site|Lugar para ver|אתר|Landmark
stadium_arena,soccer_field,basketball_stadium|Polideportivo|אולם ומגרשי ספורט|Sports centre
train_station|Estación de tren|תחנת רכבת|Railway station
bus_station|Terminal de autobuses|תחנת אוטובוסים|Bus station
post_office|Correo|דואר|Post office
police_station|Policía|משטרה|Police
granja,agriculture|Productos del campo|תוצרת חקלאית|Farm produce
industria,industrial_company|Industria|תעשייה|Industry
kibutz|Kibutz|קיבוץ|Kibbutz
cementerio|Cementerio|בית עלמין|Cemetery
telecom|Telefonía e internet|תקשורת ואינטרנט|Phone and internet
municipio|Municipalidad|עירייה|Municipality'''
# correcciones: rubro=grupo(o vacio) | trozos del nombre, separados por ;
COR='''pet_groomer=|מספרת כלבים;Groomka
cosmetology_school=|האקדמיה למקצ;Macho Barber;Sabina academy;ברבר-שופ
hair_salon=|Osmo professional;Gilad&Liat;מספרת;oksi;עיצוב שיער;Studio Hair;Hair Style;אושרית כהן;Парикмахер;ערן מלכה;אופק עזרא;Amit ifergan;Marwan Design
barber=|Barshukron;ADIR Barber
nail_salon=|Adi Tzarfati Nails;Adi hason;Pastel - Man;Nails hodaya;Mint Studio;מדיקל לב
cosmetica=|סופי קוסמ;Cosmetologist;פרא רפואית טט;טיפולי פנים;Shiran cosm;איריס קוסמ;מגי צרונה;Cosmetic Studio;לטיפוח
maquillaje=|Permanent Makeup;לאיפור ותסר;Makeup-hair;רינה אורן;לקראת כלה
estetica=|מאור לעור;Miss Pink;miss pink;Barak clinic;GJ Medical;Dr.Erpert;Светланы Эрперт;גלאל אסלאן;מירה רוזן;rita_clinic;Marina Clinic;HR Clinic;Lital Shats
tanning_salon=|ושיזוף;לשיזוף
masajes=|אסתר פיס
afilado=servicios|החידודיה
bakery=|מאפיית ביכורים;רולדין;פורנוס;לחם ארז;קונדיטוריה הראל
cafe=|ארומה;Landwer;Cafe Lalush;Café Fresh;קפה המייסדים;קפה על הנחל
falafel=|פלאפל
hummus=|חומוס;החומוסיה
burger_restaurant=|Max-burger;Red me burger;Bulls Burger;בורגראנץ;מקדונלד;McDonald
bar=|BK Pub
pizza_restaurant=|פסטה בסטה;Detroit Square;פיצריית קפה;PizzCafe
steakhouse=|סוגו גריל;גריל בר
asian_restaurant=comer|KING KONG;קינג קונג
thai_restaurant=|תאילנדית
frutos_secos=|פיצוחי
grocery_store=|כלבו הכהנים;כלבו מימון;הבוסתן
supermercado=comer|שופרסל;סופר מרקט;סופר חוף;סופר סברי;סברי ובניו;סופר פרש;Benz Market;מור-זילברמן
convenience_store=comer|טוונטי פור
delicatessen=comer|מעדני
naturista=|ניצת הדובדבן
pescaderia=|דגי רופין
ice_cream_shop=comer|גלידות דהן
smoothie_juice_bar=comer|בר bari
perfumeria=salud|Good Pharm
caja_salud=salud|מכבי שירותי;Меухедет;לאומית
urgencias=salud|טרם מיון
dental_clinic=|מרפאת שיניים;להשתלות שיניים;לרפואת שיניים;השן-עכו;דנטאל נהריה
hidroterapia=|אוקסיג'ן;Оксиджен
physical_therapy=|מרכז אלה
terapias=|התפתחות הילד;עלמא -;מגע מרפא
espiritual=servicios|מתקשרת מומ
ortopedia=|אבידור
retirement_home=ciudad|בית הורים;קרונפלד;לגיל הזהב
bookstore=compras|סטימצקי
cine=paseo|גלובוס מקס;הוט סינמה
pet_store=compras|הלו פטס;ZooCity
judaica=compras|מיטב המסורת;ארבעת המינים;דברי סופרים
campamento=compras|אמריקה לחייל
home_goods_store=compras|Home & kitchen;הכלים שלנו
department_store=compras|המשביר
manualidades=compras|יצירה ועץ
segunda_mano=compras|יד שנייה
jewelry_store=compras|Adieljwlry;Euro-Asia
shopping_mall=compras|קניון פרץ
regalos=compras|ג'נטלמן;מתניה;Sharona’s
bebes=compras|Nalimababies
mattress_store=compras|נדוניה
country=|קאנטרי;קנטרי
jovenes=|מרכז צעירים;מחלקת הנוער;תוצרת נהריה
dance_studio=paseo|למחול;דאנס אנד
memorial=|יד לבנים
museo=paseo|ליברמן
gym=belleza|אייקון פיטנס
estudio_fitness=belleza|Soul Studio;studio seva;עינבל חסון;EasyFitt;נינג'ה
pilates_studio=belleza|Elia pilates;טלאל
surf=paseo|לגלישה - Swell;Gugel Waves
bar_playa=|סוקוLove;Papaya Beach;Achziv Beach Bar;Swell bar
marina=|מרינה-נהריה
nautica=paseo|אקסטרים ים;גיא טק
rambla=|=טיילת נהריה;טיילת צפונית;טיילת צפון
fotografia=|עומק שדה
estetica=|Evita מרכז
limpieza=|חרמון ניקיון
personal=|השמה;משאבי אנוש
attorney_or_law_firm=|ערן בקר;Bdb Law
telecom=|יש לי תקשורת;Pelecom
real_estate_agent=servicios|פנורמה נכסים
investing=|איקון פלוס;Emt ייזמות;כוכב בונים
interiores=servicios|גלית אדריכ
furniture_store=compras|לעיצוב הבית
riego=compras|מרכז השקייה
plomeria=servicios|אריק דודי
cocinas=servicios|פורמגיו
nursery_and_gardening_store=compras|משתלת
hardware_store=compras|חזבון
vidrio=|Tilfish
incendio=servicios|גילוי וכיבוי
aire_auto=|MazganAuto
leasing=|גבע ליסינג
caravanas=servicios|קראוונים
billar=|GoldSnook
jabad=|חב"ד אכזיב
beneficencia=|תקוותנו;WIZO;בית שי נהריה
sindicato=|הסתדרות
yeshiva=|ישיבת;Yeshivat
ulpan=|Ulpan
apoyo=|מרכז למידה
tenis=|מועדון הטניס
preschool=ciudad|גן כנרית;גן חרצית
library=paseo|מדעטק
park=|קטקטון;Adamit Park
kibutz=|קיבוץ סהר;=עברון
cementerio=|בית עלמין
municipio=|Муниципалитет
industria=|Etgar medical;ברמד
art_gallery=|נקודת מפנה
beauty_salon=|טהרת היופי
park=|גן העיר
mens_clothing_store=|Mens Fashion
produce_store=|הפרי והירק;היישר מהחקלאי'''
# palabras del nombre (o de OpenStreetMap) que dicen que ofrece: patron ~ es|he|en
CHIPS='''פיצ(ה|רי)|pizz~Pizza|פיצה|Pizza
פסטה|pasta~Pasta|פסטה|Pasta
סושי|sushi~Sushi|סושי|Sushi
בורגר|burger|מקדונלד|mcdonald~Hamburguesas|המבורגר|Burgers
פלאפל~Falafel|פלאפל|Falafel
שווארמ~Shawarma|שווארמה|Shawarma
חומוס~Humus|חומוס|Hummus
גריל|שיפודי|סטקי~Carnes a la parrilla|על האש|Grilled meat
בורקס~Burekas|בורקס|Burekas
פיתה~Sándwiches en pita|פיתות|Pita sandwiches
בגט|סנדויץ~Sándwiches|כריכים|Sandwiches
קפה|caf[eé]|coffee|אספרסו|expresso|landwer|לנדוור|ארומה~Café|קפה|Coffee
מאפי|לחם|bakehouse|בייקרי~Pan y horneados|לחם ומאפים|Bread and baked goods
קונדיטור|patiss|פטיס~Pastelería|קונדיטוריה|Pastries
גליד|yogurt~Helados|גלידה|Ice cream
עוגי|עוגה~Galletas y tortas|עוגות ועוגיות|Cookies and cakes
בירה\\b|beer~Cerveza|בירה|Beer
\\bה?יין\\b|wine~Vinos|יין|Wine
פירות|הפרי~Frutas y verduras|פירות וירקות|Fruit and vegetables
לבנוני~Cocina libanesa|מטבח לבנוני|Lebanese food
(?<!הסרת )שיער|hair|מספר[הת](?! כלבים)|barber|תסרוק|парикмахер~Corte y peinado|תספורת ועיצוב שיער|Hair styling
החלקות~Alisado|החלקות שיער|Hair straightening
תוספות שיער~Extensiones|תוספות שיער|Hair extensions
nail|מניקור|manicure~Manicura|מניקור|Manicure
פדיקור|pedicure~Pedicura|פדיקור|Pedicure
איפור|make-?up|מאפרת~Maquillaje|איפור|Make-up
eyelash~Pestañas|ריסים|Eyelashes
שיזוף~Bronceado|שיזוף|Tanning
לייזר|laser~Láser|לייזר|Laser
פרא.?רפואית~Cosmética médica|קוסמטיקה פרא-רפואית|Medical cosmetics
אסתטי|esthetic~Tratamientos estéticos|טיפולים אסתטיים|Aesthetic treatments
עיסוי~Masajes|עיסוי|Massage
ספא\\b|\\bspa\\b~Spa|ספא|Spa
פילאט|pilates~Pilates|פילאטיס|Pilates
yoga~Yoga|יוגה|Yoga
crossfit~CrossFit|קרוספיט|CrossFit
דאנס|dance|танца|מחול~Baile|ריקוד|Dance
לימודי שחייה|לשחייה~Clases de natación|לימודי שחייה|Swimming lessons
טיפולי מים~Terapia en el agua|טיפול במים|Water therapy
karate~Karate|קראטה|Karate
jiu jitsu~Jiu-jitsu y MMA|ג'יו ג'יטסו ו-MMA|Jiu-jitsu and MMA
השתלות שיניים~Implantes dentales|השתלות שיניים|Dental implants
שיניים לילדים~Dentista infantil|רופא שיניים לילדים|Children's dentist
מעבדת שיניים~Laboratorio dental|מעבדת שיניים|Dental lab
נוטריון~Notario|נוטריון|Notary
גישור~Mediación|גישור|Mediation
מקרקעין~Derecho inmobiliario|מקרקעין|Property law
למכירה~Venta de departamentos|דירות למכירה|Flats for sale
דובאי~Inversiones en Dubái|השקעות בדובאי|Investments in Dubai
ג'ינס~Jeans|ג'ינסים|Jeans
יד שני~Segunda mano|יד שנייה|Second hand
\\bכלה\\b|\\bכלות~Novias|כלות|Bridal
וערב~Vestidos de fiesta|שמלות ערב|Evening wear
מדרסים~Plantillas|מדרסים|Insoles
מטבחים~Cocinas|מטבחים|Kitchens
עיצוב רהיטים~Muebles a medida|רהיטים בעיצוב אישי|Custom furniture
צמר\\b~Lanas|צמר|Wool
רקמה~Bordado|רקמה|Embroidery
צעצוע~Juguetes|צעצועים|Toys
מזון וציוד~Alimento y accesorios|מזון וציוד|Food and supplies
לגלישה~Clases de surf|שיעורי גלישה|Surf lessons
surf shop~Equipo de surf|ציוד גלישה|Surf gear
צלילה|diving~Buceo|צלילה|Diving
תדמית~Retratos y fotos de familia|צילומי תדמית ומשפחה|Portraits and family photos
מעבדות? .*סלולר|לסלולר|10fix~Reparación de celulares|תיקון סלולר|Phone repair
ניקיון~Limpieza|ניקיון|Cleaning
כח אדם|השמה~Selección de personal|השמה וכוח אדם|Recruitment
סוויט|suite~Suites|סוויטות|Suites
צימר~Habitación con spa|צימר|Guest suite
אירוח כפרי~Alojamiento rural|אירוח כפרי|Country lodging
וילת~Villa|וילה|Villa
שטיפה~Lavado|שטיפה|Car wash
חניון~Estacionamiento|חניון|Parking
פנצ'ר|צמיג~Neumáticos y pinchazos|צמיגים ותקרים|Tyres and punctures
דודי שמש~Calentadores solares|דודי שמש|Solar water heaters
אינסטלציה~Plomería|אינסטלציה|Plumbing
השקיי?ה~Riego|השקיה|Irrigation
כלי עבודה~Herramientas|כלי עבודה|Tools
סיעודי~Cuidados de enfermería|מחלקה סיעודית|Nursing care
דיור מוגן~Vivienda asistida|דיור מוגן|Assisted living
3 חודשים~De 3 meses a 3 años|מגיל 3 חודשים עד 3 שנים|Ages 3 months to 3 years
נרגיל~Narguiles|נרגילות|Hookahs
סיגר|טבק~Tabaco|טבק|Tobacco
piercing~Piercing|פירסינג|Piercing
24/7~24/7, según su nombre|24/7, לפי השם|24/7, going by its name
איזמי|לחייל~Equipo para soldados|ציוד לחיילים|Gear for soldiers
ולמטייל~Equipo para excursiones|ציוד לטיולים|Hiking gear
academy|אקדמיה~Cursos|קורסים|Courses
וציור|פיסול~Escultura en cerámica|פיסול קרמי|Ceramic sculpture'''
# categoria del mapa que le toca a cada rubro, cuando la fuente lo puso en otra
GR={g:v.split() for g,v in dict(belleza='beauty_salon hair_salon barber nail_salon cosmetica maquillaje estetica hair_removal tanning_salon cosmetology_school spa masajes gym estudio_fitness pilates_studio yoga_studio martial_arts_club country',
  comer='restaurant cafe bar bar_playa butcher_shop pescaderia produce_store grocery_store supermercado convenience_store delicatessen naturista frutos_secos liquor_store candy_store chocolatier smoothie_juice_bar dessert_shop ice_cream_shop asian_restaurant billar',
  salud='caja_salud dental_clinic urgencias physical_therapy hidroterapia terapias optometry hearing_aid_store pharmacy perfumeria doctors_office naturopathic_medicine',
  paseo='swimming_pool dance_studio stadium_arena scuba_diving_center surf cine tenis music_production cultural_center rambla park marina beach nautica museo',
  ciudad='beneficencia retirement_home library preschool school memorial community_center jovenes yeshiva ulpan apoyo',
  compras='pet_store bookstore judaica jewelry_store mobile_phone_store clothing_store mens_clothing_store computer_store toy_store music_store fabric_store').items()};GR={k:g for g,v in GR.items() for k in v}
OS={'outdoor_seating':('Mesas afuera','ישיבה בחוץ','Outdoor seating'),'takeaway':('Para llevar','טייק אוויי','Takeaway')}
# horario que figura en OpenStreetMap (dias 0 domingo a 6 sabado)
HOR={'בנחלה':[[[1,2,3,4,5],'09:00','23:00']],'סוגו גריל בר':[[[0,1,2,3,4,5,6],'09:00','23:00']]}
# otras palabras con las que la gente busca cada rubro
SIN={k:v for k,v in (l.split('=') for l in '''hair_salon=peluquero corte pelo cabello
barber=peluquero barbero corte pelo
nail_salon=unas manicura pedicura
cosmetica=facial limpieza cutis cosmetologa
estetica=botox medico laser cutis
masajes=masajista espalda
restaurant=comida cena almuerzo comer
cafe=desayuno cafe merienda
fast_food_restaurant=comida sandwich
burger_restaurant=hamburguesa
pizza_restaurant=pizza פיצה
bar=cerveza tragos copas pub
bakery=pan torta tortas postres croissant
grocery_store=almacen comida compras super
supermercado=super comida compras
convenience_store=super kiosco
butcher_shop=carne pollo asado
pescaderia=pescado
produce_store=verduleria fruteria
frutos_secos=nueces almendras pipas
liquor_store=vino cerveza licor
hotel=alojamiento dormir hostal habitacion
holiday_rental_home=departamento airbnb alojamiento dormir
dental_clinic=dientes muela odontologo dentistas
pharmacy=remedios medicamentos
perfumeria=remedios perfumeria
doctors_office=medico doctor clinica
caja_salud=medico doctor clinica maccabi clalit meuhedet leumit
urgencias=medico doctor hospital emergencia guardia
physical_therapy=fisioterapeuta kinesiologo
optometry=lentes anteojos gafas oculista
hearing_aid_store=oido sordera
retirement_home=ancianos abuelos geriatrico
veterinarian=veterinario perro gato mascota
pet_store=perro gato mascotas veterinaria
pet_groomer=perro mascota bano corte
gym=gimnasio musculacion pesas entrenar
pilates_studio=gimnasia clases
martial_arts_club=karate judo boxeo
clothing_store=vestidos moda camisas pantalones
womens_clothing_store=vestidos moda ropa
mens_clothing_store=camisas moda ropa
shoe_store=zapatos zapatillas calzado
jewelry_store=anillos oro joyas relojes
flowers_and_gifts_store=florista ramos floreria
furniture_store=sofa mesa cama muebleria
electronics_store=televisor computadora
appliance_store=heladera lavarropas nevera
computer_store=ordenador notebook reparacion
mobile_phone_store=telefono pantalla movil celular
bookstore=libros
hardware_store=pintura tornillos herramientas
plomeria=plomero fontanero agua caliente
carpenter=carpintero madera
automotive_repair=mecanico garaje auto coche
aire_auto=mecanico auto coche
auto_parts_store=mecanico auto coche
tire_dealer_and_repair=gomeria ruedas auto coche
auto_detailing=lavadero auto coche
car_rental_service=rent a car coche
taxi_service=taxi remis
gas_station=nafta gasolina combustible
bank=cajero dinero
money_transfer_service=cambio dinero dolares envios
insurance_agency=seguro aseguradora
accountant=contable impuestos
attorney_or_law_firm=abogado legal
divorce_and_family_law=abogado divorcio
personal_injury_law=abogado accidente
employment_law=abogado trabajo despido
real_estate_agent=alquiler departamento casa inmobiliarias
personal=trabajo empleo
fotografia=fotografo fotos
event_venue=salon boda casamiento cumpleanos
party_and_event_planning=salon boda casamiento cumpleanos
tattoo_and_piercing=tatuaje tatuador
jewish_place_of_worship=templo beit kneset rezar
preschool=guarderia gan ninos
ulpan=hebreo idioma aprender
school=colegio
post_office=doar paquete carta
bus_station=colectivo egged omnibus
train_station=tren'''.split('\n'))}
# negocios con direccion en otra localidad: Karmiel, Mesilat Zion, Maalot, Acre, Yaara, Ben Ami y Makr
OTRA=['אופטיקה מבט','חוות השליו','כהן - רוגוזינסקי','אושרית כהן','גולדן סוויט','משק אריאל','Keep Smile']
# informacion publicada por la guia NANA (nana.org.il/directory)
NANA={'Cacao HaGalil':dict(d=['Chocolates artesanales, cajas de regalo y talleres para hacerlos uno mismo.','שוקולד בעבודת יד, מארזי מתנה וסדנאות.','Handmade chocolates, gift boxes and hands-on workshops.'],t=['+972555003696'],w='972555003696',i=1)}
sa=lambda s:''.join(q for q in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(q))
RT={};RK={}
for l in RUB.split('\n'):
  k,*v=l.split('|');k=k.split(',');RT[k[0]]=v+mas(v[0])+[' '.join([*(SIN.pop(q) for q in k if q in SIN),OTROS[v[0]][2]]).strip()]
  for q in k:RK[q]=k[0]
assert not SIN,SIN
CR=[]
for l in COR.split('\n'):
  a,b=l.split('|',1);k,g=a.split('=');assert k in RK,k;CR.append((RK[k],g,b.split(';')))
CH=[(re.compile(p,re.I),v.split('|')+mas(v.split('|')[0])) for p,v in (l.rsplit('~',1) for l in CHIPS.split('\n'))]
def enlace(u):
  d=re.sub(r'^https?://(www\.)?','',u,flags=re.I).split('/')[0].lower()
  if 'wa.me' in d or 'whatsapp' in d:return 'wa'
  if 'instagram' in d:return 'ig'
  if 'facebook' in d:return 'fb'
  if 'youtube' in d:return 'yt'
  if 'booking.com' in d:return 'bk'
  if re.search(r'tabit|tbit\.be|ontopo|wolt|plweb|mishloh',d):return 'mn'
  return 'web'
L=json.load(open(R/'data/lugares.json'));P=pq.read_table(R/'fuentes/place.parquet').to_pylist();ARR=json.load(open(R/'data/arreglos.json'))
OSM=[e['tags'] for e in json.load(open(R/'fuentes/osm.json'))['elements'] if e.get('tags',{}).get('name')];PLA={'Papaya beach':'Papaya Beach','הטרסה':'Terasa','פסטה בסטה':'פסטה בסטה נהריה','Landwer':'Landwer',"מקדונלד'ס":"מקדונלד'ס"}
by=collections.defaultdict(list)
for r in P:by[(r['names']['primary'] or '').strip()].append(r)
# solo lugares de Overture: los edificios del directorio municipal (sitio:) pueden llamarse igual que un duplicado oculto
fuera=[l[0] for l in L if l[0] in ARR and ARR[l[0]] is None and not l[2].startswith(('o.','sitio:'))]
L=[l for l in L if l[0] not in fuera or l[2].startswith(('o.','sitio:'))]
# telefonos escritos sin el codigo de pais, o con el codigo al final; y un enlace que no lleva al negocio
for l in L:
  l[5]=re.sub(r'^\+([2-489]\d{7}|5\d{8})(972)?$',r'+972\1',l[5])
  if 'youtube.com/feed' in l[6]:l[6]=''
  # su direccion es de otra localidad: sin punto en el mapa y sin vidriera
  if any(q in l[0] for q in OTRA):l[8]=None;l[11:12]=[1]
open(R/'data/lugares.json','w').write('[\n'+',\n'.join(json.dumps(l,ensure_ascii=False,separators=(',',':')) for l in L)+'\n]')
SU={s['n']:s for s in json.load(open(R/'data/sumados.json'))['l']};rub={};chi={};N=[];usa=collections.Counter();sinr=[]
idx=lambda d,v:d.setdefault(tuple(v),len(d))
for l in L:
  n=l[0];nn=re.sub('[\u0591-\u05c7]','',n)
  if n in SU:N.append({'r':idx(rub,RT[RK[SU[n]['r']]])});continue
  if not n or l[2].startswith(('o.','sitio:')) or n not in by:N.append(0);continue
  m=lambda r:((r['bbox']['xmin']-35.0945)*KX-l[3])**2+((r['bbox']['ymin']-33.0065)*KY-l[4])**2
  F=sorted(by[n],key=lambda r:(r['phones'] or [''])[0]!=l[5] if l[5] else m(r));r=F[0];k=RK.get((r['taxonomy'] or {}).get('primary') or '');g=''
  for a,b,q in CR:
    if any((n==x[1:] if x[0]=='=' else x.lower() in nn.lower()) for x in q):k=a;g=b;usa[a]+=1;break
  o={};na=NANA.get(n,{})
  if k:o['r']=idx(rub,RT[k])
  else:sinr.append((n,(r['taxonomy'] or {}).get('primary')))
  g=g or GR.get(k) or ''
  if g and g!=l[1]:o['g']=g
  c=[v for p,v in CH if p.search(n)]
  for t in OSM:
    if PLA.get(t['name'])==n:c+=[[*v,*mas(v[0])] for q,v in OS.items() if t.get(q)=='yes']
  # lo que ya dice el rubro no se repite (Pizzeria: Pizza)
  c=[v for i,v in enumerate(c) if v not in c[:i] and (not k or sa(v[0])[:4] not in sa(RT[k][0]))]
  if c:o['c']=[idx(chi,v) for v in c]
  t=[p for r in F for p in (r['phones'] or [])]+na.get('t',[]);t=[p for i,p in enumerate(t) if p not in t[:i] and p!=l[5]]
  t=[re.sub(r'^\+([2-489]\d{7}|5\d{8})(972)?$',r'+972\1',p) for p in t];t=[p for i,p in enumerate(t) if p not in t[:i] and p!=l[5]]
  if t:o['t']=t[:3]
  if n in HOR:o['h']=HOR[n]
  ml=[p.strip().lower() for r in F for p in (r['emails'] or []) if re.fullmatch(r'[^@\s]+@[^@\s]+\.\w+',p.strip())]
  if ml:o['m']=sorted(set(ml),key=ml.index)[:2]
  fb=[re.search(r'facebook\.com/(\d+)$',s) for r in F for s in (r['socials'] or [])];fb=[x[1] for x in fb if x]
  if fb:o['f']=fb[0]
  if l[6]:
    e=enlace(l[6])
    if e!='web':o['w']=e
  if na.get('d'):o['d']=na['d']+mas(na['d'][0])
  if na.get('w'):o['wa']=na['w']
  if na.get('i'):o['i']=1
  if r['confidence']<.7:o['q']=1
  if any(q in n for q in OTRA):o['z']=1
  N.append(o)
json.dump({'fecha':'2026-12','rubros':[list(v) for v in rub],'ofrece':[list(v) for v in chi],'l':N},open(R/'data/negocios.json','w'),ensure_ascii=False,separators=(',',':'))
B=[o for o in N if o];print('sacados',len(fuera),'lugares',len(L),'negocios',len(B),{k:sum(1 for o in B if k in o) for k in 'r g c t m f w d q h'.split()},'rubros',len(rub),'ofrece',len(chi),'bytes',(R/'data/negocios.json').stat().st_size);print('sin rubro',sinr)
no=[x for _,_,q in CR for x in q if not any((l[0]==x[1:] if x[0]=='=' else x.lower() in re.sub('[\u0591-\u05c7]','',l[0]).lower()) for l in L)];print('correcciones sin uso',no)
