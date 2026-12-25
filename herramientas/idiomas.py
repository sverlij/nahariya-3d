"""Ruso y frances de los textos que generan negocios.py y migunyot.py. Clave: el texto en español.
Linea: español | ruso | frances | (opcional) otras palabras de busqueda en ruso y frances.
Si falta una traduccion el programa se detiene: nunca se guarda un texto a medias."""
NEG='''Salón de belleza|Салон красоты|Institut de beauté|косметолог esthéticienne
Peluquería|Парикмахерская|Salon de coiffure|стрижка парикмахер coiffeur coupe
Barbería|Барбершоп|Barbier|стрижка мужская парикмахер coiffeur homme
Manicura y uñas|Маникюр и ногти|Manucure et ongles|педикюр pédicure
Cosmética y cuidado de la piel|Косметология и уход за кожей|Cosmétique et soins de la peau|косметолог лицо esthéticienne visage
Maquillaje y peinados|Макияж и причёски|Maquillage et coiffure|визажист
Clínica estética|Клиника эстетической медицины|Clinique esthétique|ботокс врач botox médecin
Depilación|Эпиляция|Épilation|депиляция
Bronceado y belleza|Загар и красота|Bronzage et beauté|солярий solarium
Escuela de belleza y barbería|Школа красоты и барберов|École de beauté et de coiffure|курсы formation
Spa|Спа|Spa|
Masajes|Массаж|Massages|массажист спина masseur dos
Restaurante|Ресторан|Restaurant|еда ужин обед manger dîner déjeuner
Cafetería|Кафе|Café|кофе кофейня завтрак petit-déjeuner
Comida rápida|Фастфуд|Restauration rapide|быстрое питание еда fast-food sandwich
Hamburguesería|Бургерная|Burgers|гамбургер hamburger
Pizzería|Пиццерия|Pizzeria|пицца pizza
Falafel|Фалафель|Falafel|
Humus|Хумусная|Houmous|хумус
Comida de Medio Oriente|Ближневосточная кухня|Cuisine du Moyen-Orient|восточная кухня orientale
Restaurante turco|Турецкий ресторан|Restaurant turc|
Parrilla|Гриль-ресторан|Grillades|мясо шашлык стейк viande steak
Sushi y comida japonesa|Суши и японская кухня|Sushis et cuisine japonaise|
Comida asiática|Азиатская кухня|Cuisine asiatique|китайская chinois
Comida tailandesa|Тайская кухня|Cuisine thaïlandaise|
Restaurante informal|Закусочная|Restaurant décontracté|
Bar|Бар|Bar|пиво коктейли паб bière cocktails pub
Panadería y pastelería|Пекарня и кондитерская|Boulangerie-pâtisserie|хлеб торт булочная pain gâteau
Dulces y postres|Сладости и десерты|Douceurs et desserts|
Heladería|Кафе-мороженое|Glacier|мороженое glace
Golosinas|Конфеты и сладости|Confiserie|bonbons
Chocolatería|Шоколад ручной работы|Chocolatier|
Jugos y batidos|Соки и смузи|Jus et smoothies|
Alimentos y almacén|Продуктовый магазин|Épicerie|продукты еда супермаркет supermarché courses
Supermercado|Супермаркет|Supermarché|продукты магазин courses
Minimercado|Минимаркет|Supérette|продукты магазин épicerie
Fiambrería y delicatessen|Деликатесы|Épicerie fine|колбаса сыр traiteur charcuterie
Carnicería|Мясной магазин|Boucherie|мясо курица мясник viande poulet
Pescadería|Рыбный магазин|Poissonnerie|рыба poisson
Frutas y verduras|Овощи и фрукты|Fruits et légumes|
Tienda de productos naturales|Магазин натуральных продуктов|Magasin bio|
Frutos secos y semillas|Орехи и семечки|Fruits secs et graines|noix
Vinos y bebidas alcohólicas|Вино и алкоголь|Vins et spiritueux|водка пиво alcool bière
Narguiles y tabaco|Кальяны и табак|Narguilés et tabac|сигареты chicha cigarettes
Hotel|Отель|Hôtel|гостиница жильё hébergement dormir
Alojamiento por días|Посуточное жильё|Location de vacances|гостиница апартаменты циммер appartement gîte
Complejo de playa|Пляжный курорт|Village de vacances en bord de mer|
Dentista|Стоматология|Dentiste|зубной врач стоматолог зубы dents
Farmacia|Аптека|Pharmacie|лекарства médicaments
Farmacia y perfumería|Аптека и косметика|Pharmacie et parfumerie|лекарства парфюмерия médicaments
Centro médico|Медицинский центр|Centre médical|врач доктор клиника поликлиника médecin docteur clinique
Caja de salud (kupat jolim)|Больничная касса (купат-холим)|Caisse de santé (koupat holim)|врач доктор поликлиника маккаби клалит меухедет леумит médecin docteur
Urgencias médicas|Неотложная медицинская помощь|Urgences médicales|врач больница médecin hôpital
Ambulancias|Скорая помощь|Ambulances|
Fisioterapia y rehabilitación|Физиотерапия и реабилитация|Kinésithérapie et rééducation|физиотерапевт kiné physiothérapie
Natación e hidroterapia|Плавание и гидротерапия|Natation et hydrothérapie|бассейн piscine
Hierbas y medicina natural|Лечебные травы и натуральная медицина|Plantes médicinales et médecine naturelle|
Terapias y desarrollo|Терапия и развитие|Thérapies et développement|
Coaching personal|Личный коучинг|Coaching personnel|
Consejería espiritual|Духовные консультации|Conseil spirituel|
Óptica|Оптика|Opticien|очки линзы lunettes lentilles
Audición y audífonos|Слух и слуховые аппараты|Audition et appareils auditifs|
Plantillas y calzado cómodo|Стельки и удобная обувь|Semelles et chaussures confortables|
Hogar de mayores|Дом престарелых|Maison de retraite|пожилые personnes âgées
Veterinaria|Ветеринарная клиника|Vétérinaire|ветеринар собака кошка chien chat
Tienda de mascotas|Зоомагазин|Animalerie|собака кошка корм chien chat
Peluquería canina|Стрижка собак|Toilettage pour chiens|груминг
Gimnasio|Тренажёрный зал|Salle de sport|спортзал фитнес тренировка gym musculation fitness
Entrenamiento y fitness|Фитнес-студия|Studio de fitness|тренировка спортзал sport
Pilates|Пилатес|Pilates|
Yoga|Йога|Yoga|
Danza|Танцы|Danse|
Artes marciales|Боевые искусства|Arts martiaux|карате дзюдо бокс karaté judo boxe
Piscina|Бассейн|Piscine|плавание natation
Club deportivo y piscina|Спортивный клуб с бассейном|Club de sport avec piscine|
Club de tenis|Теннисный клуб|Club de tennis|
Surf|Сёрфинг|Surf|
Buceo|Дайвинг|Plongée|
Actividades y servicios náuticos|Водный спорт и морские услуги|Sports nautiques et services marins|лодка яхта bateau
Ropa|Одежда|Vêtements|платья мода robes mode
Ropa de mujer|Женская одежда|Vêtements pour femmes|платья мода robes mode
Ropa de hombre|Мужская одежда|Vêtements pour hommes|рубашки мода chemises mode
Ropa de segunda mano|Секонд-хенд|Vêtements d’occasion|одежда friperie
Lencería|Нижнее бельё|Lingerie|
Ropa y calzado deportivo|Спортивная одежда и обувь|Vêtements et chaussures de sport|кроссовки baskets
Novias y vestidos de fiesta|Свадебные и вечерние платья|Robes de mariée et de soirée|невеста
Zapatería|Обувь|Chaussures|туфли кроссовки baskets
Joyería|Ювелирный магазин|Bijouterie|кольца золото часы украшения bijoux or montres
Flores y regalos|Цветы и подарки|Fleurs et cadeaux|букет флорист bouquet fleuriste
Regalos|Подарки|Cadeaux|
Centro comercial|Торговый центр|Centre commercial|каньон магазины magasins
Tienda departamental|Универмаг|Grand magasin|
Artículos para el hogar|Товары для дома|Articles pour la maison|посуда vaisselle
Muebles|Мебель|Meubles|диван стол кровать canapé table lit
Colchones y ropa de cama|Матрасы и постельное бельё|Matelas et linge de lit|
Iluminación|Освещение|Luminaires|лампы lampes
Telas, lanas y costura|Ткани, пряжа и шитьё|Tissus, laine et couture|
Bordado y estampado|Вышивка и печать|Broderie et impression|
Electrónica|Электроника|Électronique|телевизор компьютер télévision ordinateur
Electrodomésticos|Бытовая техника|Électroménager|холодильник стиральная машина réfrigérateur
Computadoras|Компьютеры|Ordinateurs|ноутбук ремонт informatique réparation
Celulares y reparación|Телефоны и ремонт|Téléphones et réparation|мобильный смартфон portable
Librería|Книжный магазин|Librairie|книги livres
Juguetes|Игрушки|Jouets|
Artículos de judaísmo|Иудаика|Articles de judaïsme|
Instrumentos musicales|Музыкальные инструменты|Instruments de musique|
Artículos para bebés|Товары для малышей|Articles pour bébés|дети
Equipo militar y de excursión|Армейское и походное снаряжение|Équipement militaire et de randonnée|
Arte y manualidades|Творчество и рукоделие|Arts et loisirs créatifs|
Bicicletas|Велосипеды|Vélos|
Motos|Мотоциклы|Motos|скутер scooter
Ferretería y materiales|Стройматериалы и инструменты|Quincaillerie et matériaux|краска хозтовары peinture outils
Calentadores solares y plomería|Солнечные бойлеры и сантехника|Chauffe-eau solaires et plomberie|сантехник дуд-шемеш plombier
Riego, jardín y hogar|Полив, сад и дом|Arrosage, jardin et maison|
Vivero|Питомник растений|Pépinière|растения садовый центр plantes jardinerie
Carpintería|Столярная мастерская|Menuiserie|столяр menuisier
Cocinas a medida|Кухни на заказ|Cuisines sur mesure|
Arquitectura y diseño de interiores|Архитектура и дизайн интерьера|Architecture et décoration d’intérieur|
Reparación de tablas de surf|Ремонт досок для сёрфинга|Réparation de planches de surf|
Detección y extinción de incendios|Пожарная сигнализация и пожаротушение|Détection et extinction d’incendie|
Sistemas de seguridad|Системы безопасности|Systèmes de sécurité|камеры сигнализация caméras alarme
Afilado de cuchillos y tijeras|Заточка ножей и ножниц|Affûtage de couteaux et de ciseaux|
Taller mecánico|Автосервис|Garage automobile|механик гараж машина ремонт mécanicien voiture
Aire acondicionado para autos|Автокондиционеры|Climatisation auto|машина voiture
Repuestos y accesorios para autos|Автозапчасти и аксессуары|Pièces et accessoires auto|машина voiture
Neumáticos|Шины|Pneus|шиномонтаж колёса машина roues voiture
Lavado de autos|Автомойка|Lavage auto|мойка машина voiture
Alquiler de autos|Прокат автомобилей|Location de voitures|аренда машин louer
Leasing y financiación de autos|Лизинг и автокредиты|Leasing et financement auto|
Casas rodantes a medida|Автодома на заказ|Caravanes sur mesure|караван camping-car
Taxis|Такси|Taxis|
Gasolinera|Заправка|Station-service|бензин топливо essence carburant
Banco|Банк|Banque|банкомат деньги distributeur argent
Servicios financieros y giros|Финансовые услуги и переводы|Services financiers et transferts d’argent|обмен валюты доллары change dollars
Asesoría hipotecaria|Ипотечные консультации|Conseil en prêt immobilier|ипотека машканта hypothèque
Seguros|Страхование|Assurances|страховка
Contador|Бухгалтер и аудитор|Expert-comptable|налоги comptable impôts
Abogados|Адвокаты|Avocats|юрист avocat
Abogados de familia|Адвокаты по семейным делам|Avocats en droit de la famille|развод divorce
Abogados de daños personales|Адвокаты по делам о вреде здоровью|Avocats en dommages corporels|авария accident
Abogados laborales|Адвокаты по трудовому праву|Avocats en droit du travail|
Inmobiliaria|Агентство недвижимости|Agence immobilière|квартира аренда риелтор маклер appartement location maison
Desarrollo inmobiliario|Застройщик|Promotion immobilière|недвижимость
Personal y recursos humanos|Подбор персонала|Recrutement et ressources humaines|работа вакансии travail emploi
Limpieza y personal|Уборка и персонал|Nettoyage et personnel|
Fotografía|Фотография|Photographie|фотограф photographe
Estudio de música|Музыкальная студия|Studio de musique|
Conservatorio de música|Музыкальная школа|Conservatoire de musique|консерватория
Eventos y fiestas|Мероприятия и праздники|Événements et fêtes|зал свадьба день рождения salle mariage anniversaire
Tatuajes y piercing|Татуировки и пирсинг|Tatouages et piercings|тату tatoueur
Arte y galería|Искусство и галерея|Art et galerie|
Cine|Кинотеатр|Cinéma|кино film
Centro cultural|Культурный центр|Centre culturel|
Biblioteca|Библиотека|Bibliothèque|
Museo|Музей|Musée|
Memoria y homenaje a los caídos|Центр памяти павших|Mémorial des soldats tombés|
Billar y bar|Бильярд и бар|Billard et bar|
Circo|Цирк|Cirque|
Centro comunitario|Общественный центр|Centre communautaire|матнас
Juventud|Молодёжный центр|Centre pour la jeunesse|
Beit Jabad|Бейт Хабад|Beth Habad|
Asociación de ayuda|Благотворительная организация|Association caritative|
Sindicato|Профсоюз|Syndicat|
Centro de absorción|Центр абсорбции|Centre d’intégration|репатрианты олим immigrants olim
Sinagoga|Синагога|Synagogue|
Yeshivá|Иешива|Yeshiva|
Escuela|Школа|École|
Jardín de infantes|Детский сад|Jardin d’enfants|ясли садик crèche maternelle
Clases de hebreo (ulpán)|Курсы иврита (ульпан)|Cours d’hébreu (oulpan)|учить язык apprendre langue
Apoyo escolar|Учебный центр|Soutien scolaire|репетитор
Centro de emprendimiento|Центр предпринимательства|Centre d’entrepreneuriat|
Parque|Парк|Parc|
Jardín botánico|Ботанический сад|Jardin botanique|
Playa|Пляж|Plage|
Bar de playa|Пляжный бар|Bar de plage|
Marina|Марина|Marina|
Rambla|Набережная|Promenade|
Lugar para ver|Достопримечательность|Site à voir|
Polideportivo|Спортивный комплекс|Complexe sportif|стадион stade
Estación de tren|Железнодорожная станция|Gare|поезд вокзал train
Terminal de autobuses|Автовокзал|Gare routière|автобус bus
Correo|Почта|Poste|посылка письмо colis lettre
Policía|Полиция|Police|
Productos del campo|Фермерские продукты|Produits de la ferme|
Industria|Промышленность|Industrie|завод usine
Kibutz|Кибуц|Kibboutz|
Cementerio|Кладбище|Cimetière|
Telefonía e internet|Телефон и интернет|Téléphonie et internet|
Municipalidad|Муниципалитет|Mairie|мэрия ирия
Pizza|Пицца|Pizza|
Pasta|Паста|Pâtes|
Sushi|Суши|Sushis|
Hamburguesas|Гамбургеры|Hamburgers|
Shawarma|Шаурма|Chawarma|
Carnes a la parrilla|Мясо на гриле|Grillades|
Burekas|Бурекасы|Bourekas|
Sándwiches en pita|Сэндвичи в пите|Sandwichs dans une pita|
Sándwiches|Сэндвичи|Sandwichs|
Café|Кофе|Café|
Pan y horneados|Хлеб и выпечка|Pain et viennoiseries|
Pastelería|Кондитерские изделия|Pâtisseries|
Helados|Мороженое|Glaces|
Galletas y tortas|Печенье и торты|Biscuits et gâteaux|
Cerveza|Пиво|Bière|
Vinos|Вино|Vins|
Cocina libanesa|Ливанская кухня|Cuisine libanaise|
Corte y peinado|Стрижка и укладка|Coupe et coiffure|
Alisado|Выпрямление волос|Lissage|
Extensiones|Наращивание волос|Extensions de cheveux|
Manicura|Маникюр|Manucure|
Pedicura|Педикюр|Pédicure|
Maquillaje|Макияж|Maquillage|
Pestañas|Ресницы|Cils|
Bronceado|Загар|Bronzage|
Láser|Лазер|Laser|
Cosmética médica|Медицинская косметология|Cosmétique médicale|
Tratamientos estéticos|Эстетические процедуры|Soins esthétiques|
CrossFit|Кроссфит|CrossFit|
Baile|Танцы|Danse|
Clases de natación|Уроки плавания|Cours de natation|
Terapia en el agua|Водная терапия|Thérapie en piscine|
Karate|Карате|Karaté|
Jiu-jitsu y MMA|Джиу-джитсу и ММА|Jiu-jitsu et MMA|
Implantes dentales|Зубные имплантаты|Implants dentaires|
Dentista infantil|Детский стоматолог|Dentiste pour enfants|
Laboratorio dental|Зуботехническая лаборатория|Laboratoire dentaire|
Notario|Нотариус|Notaire|
Mediación|Медиация|Médiation|
Derecho inmobiliario|Право недвижимости|Droit immobilier|
Venta de departamentos|Продажа квартир|Vente d’appartements|
Inversiones en Dubái|Инвестиции в Дубае|Investissements à Dubaï|
Jeans|Джинсы|Jeans|
Segunda mano|Секонд-хенд|Occasion|
Novias|Для невест|Mariage|
Vestidos de fiesta|Вечерние платья|Robes de soirée|
Plantillas|Стельки|Semelles|
Cocinas|Кухни|Cuisines|
Muebles a medida|Мебель на заказ|Meubles sur mesure|
Lanas|Пряжа|Laine|
Bordado|Вышивка|Broderie|
Alimento y accesorios|Корм и аксессуары|Nourriture et accessoires|
Clases de surf|Уроки сёрфинга|Cours de surf|
Equipo de surf|Снаряжение для сёрфинга|Matériel de surf|
Retratos y fotos de familia|Портреты и семейные фото|Portraits et photos de famille|
Reparación de celulares|Ремонт телефонов|Réparation de téléphones|
Limpieza|Уборка|Nettoyage|
Selección de personal|Подбор персонала|Recrutement|
Suites|Люксы|Suites|
Habitación con spa|Циммер|Gîte|
Alojamiento rural|Загородное жильё|Hébergement rural|
Villa|Вилла|Villa|
Lavado|Мойка|Lavage|
Estacionamiento|Парковка|Parking|
Neumáticos y pinchazos|Шины и ремонт проколов|Pneus et crevaisons|
Calentadores solares|Солнечные бойлеры|Chauffe-eau solaires|
Plomería|Сантехника|Plomberie|
Riego|Полив|Arrosage|
Herramientas|Инструменты|Outils|
Cuidados de enfermería|Сестринский уход|Soins infirmiers|
Vivienda asistida|Жильё с уходом для пожилых|Résidence services|
De 3 meses a 3 años|От 3 месяцев до 3 лет|De 3 mois à 3 ans|
Narguiles|Кальяны|Narguilés|
Tabaco|Табак|Tabac|
Piercing|Пирсинг|Piercing|
24/7, según su nombre|24/7, судя по названию|24h/24, d’après son nom|
Equipo para soldados|Снаряжение для солдат|Équipement pour soldats|
Equipo para excursiones|Походное снаряжение|Matériel de randonnée|
Cursos|Курсы|Formations|
Escultura en cerámica|Керамическая скульптура|Sculpture en céramique|
Mesas afuera|Столики на улице|Terrasse|
Para llevar|Навынос|À emporter|
Chocolates artesanales, cajas de regalo y talleres para hacerlos uno mismo.|Шоколад ручной работы, подарочные наборы и мастер-классы.|Chocolats artisanaux, coffrets cadeaux et ateliers.|'''
# lugares de la lista municipal de migunyot
MIG='''Junto a la parada de autobús|Рядом с автобусной остановкой|À côté de l’arrêt de bus
Centro comercial|Торговый центр|Centre commercial
Centro de tenis del Sportek|Теннисный центр «Спортек»|Centre de tennis du Sportek
Parque de cultura y ocio (skate)|Парк культуры и отдыха (скейт-парк)|Parc de culture et de loisirs (skatepark)
Sinagoga del barrio Boymel-Achziv|Синагога, район Боймель-Ахзив|Synagogue du quartier Boymel-Achziv
Junto a los jardines de infantes, Boymel-Achziv|Рядом с детскими садами, Боймель-Ахзив|Près des jardins d’enfants, Boymel-Achziv
Estacionamiento frente al parque Gil|Парковка напротив парка Гиль|Parking en face du parc Gil
Jardín botánico y zoológico|Ботанический сад и зоопарк|Jardin botanique et zoologique
Centro comercial, esquina Shapira|Торговый центр, угол улицы Шапира|Centre commercial, angle Shapira
Estacionamiento de la rambla del muelle, lado sureste|Парковка набережной у пирса, юго-восточная сторона|Parking de la promenade de la jetée, côté sud-est
Canchas de la escuela ORT|Спортплощадки школы ОРТ|Terrains de sport de l’école ORT
Cerca de la entrada a la rambla del tren|Рядом со входом на аллею вдоль железной дороги|Près de l’entrée de la promenade du chemin de fer
Casa Lieberman, lado este|Дом Либермана, восточная сторона|Maison Lieberman, côté est
Junto a la cancha, edificio Neve Alon|Рядом со спортплощадкой, здание Неве-Алон|À côté du terrain de sport, bâtiment Neve Alon
Yeshivá Abir Yaakov|Иешива Абир Яаков|Yeshiva Abir Yaakov
Barrio Katznelson|Район Кацнельсон|Quartier Katznelson
Rambla del muelle, al sur del escenario|Набережная у пирса, к югу от сцены|Promenade de la jetée, au sud de la scène
Centro de tenis del Sportek, sur|Теннисный центр «Спортек», юг|Centre de tennis du Sportek, sud
Centro de tenis del Sportek, norte|Теннисный центр «Спортек», север|Centre de tennis du Sportek, nord
Centro de tenis del Sportek, en la cancha|Теннисный центр «Спортек», на корте|Centre de tennis du Sportek, sur le court
Centro comercial, edificio Neve Alon|Торговый центр, здание Неве-Алон|Centre commercial, bâtiment Neve Alon
Centro de tenis y deportes|Центр тенниса и спорта|Centre de tennis et de sport
Junto a las canchas de la escuela Golda|Рядом со спортплощадками школы Голда|Près des terrains de sport de l’école Golda
Academia de fútbol, junto al estacionamiento norte|Футбольная академия, рядом с северной парковкой|Académie de football, près du parking nord
Parada de autostop hacia el norte|Место для автостопа, в сторону севера|Arrêt d’auto-stop, direction nord
Parque Magshim|Парк Магшим|Parc Magshim
Rambla IDB, junto al parque de aventuras|Набережная IDB, рядом с парком приключений|Promenade IDB, près du parc d’aventures
Parque para niños con necesidades especiales|Парк для детей с особыми потребностями|Parc pour enfants à besoins particuliers
Rambla IDB sur, frente a la rambla Balfour|Набережная IDB, юг, напротив аллеи Бальфур|Promenade IDB sud, en face de la promenade Balfour
Centro comercial Ein Sara|Торговый центр Эйн-Сара|Centre commercial Ein Sara
Centro comercial Trumpeldor|Торговый центр Трумпельдор|Centre commercial Trumpeldor
Playa Galei Galil|Пляж Галей-Галиль|Plage Galei Galil
Parque de la Familia, en el medio|Семейный парк, середина парка|Parc de la Famille, au milieu du parc
Portón este de la escuela Golda|Восточные ворота школы Голда|Portail est de l’école Golda
Veterinaria municipal, portón oeste de la escuela Golda|Ветеринарная служба, западные ворота школы Голда|Service vétérinaire, portail ouest de l’école Golda
Frente a la entrada este del parque Gil|Напротив восточного входа в парк Гиль|En face de l’entrée est du parc Gil
Complejo de negocios|Деловой комплекс|Complexe commercial
Parque central del barrio Ariel Sharon|Центральный парк, район Ариэль Шарон|Parc central, quartier Ariel Sharon
Frente a la plaza de juegos|Напротив детской площадки|En face de l’aire de jeux
Portón de la escuela Ussishkin|Ворота школы Усышкин|Portail de l’école Ussishkin
Playa Sokolov|Пляж Соколов|Plage Sokolov
Casa Lieberman|Дом Либермана|Maison Lieberman
Junto a los talleres, frente al barrio Ussishkin|Рядом с автомастерскими, напротив района Усышкин|Près des garages, en face du quartier Ussishkin
Junto a las canchas de petanca|Рядом с площадками для петанка|Près des terrains de pétanque
Rambla IDB|Набережная IDB|Promenade IDB
Estacionamiento del polideportivo Ein Sara|Парковка спортзала Эйн-Сара|Parking de la salle de sport Ein Sara
Parada junto al parque Katznelson|Остановка подвозки у парка Кацнельсон|Arrêt de navette près du parc Katznelson
Parada de la escuela Galil|Остановка подвозки школы Галиль|Arrêt de navette de l’école Galil
Junto a la escuela HaDror y el liceo ORT Magshim|Рядом со школой Ха-Дрор и старшей школой ОРТ Магшим|Près de l’école HaDror et du lycée ORT Magshim
Parque Moshe Sne|Парк Моше Снэ|Parc Moshe Sne
Plaza de juegos|Детская площадка|Aire de jeux
Estacionamiento sur del parque de deportes|Южная парковка Спортивного парка|Parking sud du parc des sports
Estacionamiento norte del Parque de la Familia|Северная парковка Семейного парка|Parking nord du Parc de la Famille
Canchas de tenis|Теннисные корты|Courts de tennis
Estacionamiento de Shufersal|Парковка супермаркета «Шуферсаль»|Parking du supermarché Shufersal
Enfrente, junto a los aparatos de gimnasia|Напротив, рядом с тренажёрами|En face, près des appareils de fitness
En la esquina|На углу|À l’angle
Parque Efraim Sharir|Парк Эфраим Шарир|Parc Efraim Sharir
Cerca de la tienda de surf|Рядом с магазином для сёрфинга|Près du magasin de surf
Sinagoga Avraham Avinu|Синагога Авраам Авину|Synagogue Avraham Avinu
Cementerio militar, lado oeste, enfrente|Военное кладбище, западная сторона, напротив|Cimetière militaire, côté ouest, en face
Parada en la entrada al bulevar|Остановка подвозки у начала бульвара Гаатон|Arrêt de navette à l’entrée du boulevard HaGaaton
Estacionamiento frente a HaMashbir|Парковка перед «Ха-Машбир»|Parking devant HaMashbir
Weizmann 59|Вейцман, 59|59 Weizmann
Seguro Nacional (Bituaj Leumi)|Битуах Леуми (национальное страхование)|Assurance nationale (Bitouah Leoumi)
Centro de la ciudad|Центр города|Centre-ville
Rambla del canal Saar|Аллея вдоль канала Саар|Promenade du canal Saar
Parque Tel Hai|Парк Тель-Хай|Parc Tel Haï
Parada Weizmann-Gaaton|Остановка Вейцман-Гаатон|Arrêt Weizmann-Gaaton
Estacionamiento en la esquina|Парковка на углу|Parking à l’angle
Pasaje Panorama|Пассаж «Панорама»|Passage Panorama
Parada de la Ulpaná Harel|Остановка подвозки ульпаны Харэль|Arrêt de navette de l’oulpana Harel
Dentro del cementerio, frente a la calle HaShayara|Внутри кладбища, напротив улицы Ха-Шаяра|Dans le cimetière, en face de la rue HaShayara
Estacionamiento este del parque de deportes|Восточная парковка Спортивного парка|Parking est du parc des sports
Frente al Sportek, junto al anfiteatro sur|Напротив «Спортека», рядом с южным амфитеатром|En face du Sportek, près de l’amphithéâtre sud
Correo|Почта|Bureau de poste
Centro del barrio (número 3)|Центр района (номер 3)|Centre du quartier (numéro 3)
En la calle|На улице|Dans la rue
Canchas junto a la escuela Ariel Sharon|Спортплощадки у школы Ариэль Шарон|Terrains de sport près de l’école Ariel Sharon
Cruce principal de Nahariya, hacia el este|Главный перекрёсток Нагарии, в сторону востока|Carrefour principal de Nahariya, direction est
Parada hacia el oeste, cerca del hospital|Автобусная остановка в сторону запада, рядом с больницей|Arrêt de bus direction ouest, près de l’hôpital
Estacionamiento del parque Gil, junto a la cancha de básquet|Парковка парка Гиль, рядом с баскетбольной площадкой|Parking du parc Gil, près du terrain de basket
Estacionamiento de la playa Shirat HaYam, rambla norte|Парковка пляжа Шират ха-Ям, северная набережная|Parking de la plage Shirat HaYam, promenade nord
Parada frente al centro de informática, hacia el norte|Автобусная остановка напротив вычислительного центра, в сторону севера|Arrêt de bus en face du centre informatique, direction nord
Cerca del minimercado|Рядом с минимаркетом|Près de la supérette
Frente al centro comercial|Напротив торгового центра|En face du centre commercial
En el cruce, barrio Shimon Peres|У перекрёстка, район Шимон Перес|Au carrefour, quartier Shimon Peres
Parada frente al centro de informática, hacia el sur|Автобусная остановка напротив вычислительного центра, в сторону юга|Arrêt de bus en face du centre informatique, direction sud
Barrio Ein Sara|Район Эйн-Сара|Quartier Ein Sara
Hacia el oeste, junto a la rotonda|В сторону запада, рядом с кольцевой развязкой|Direction ouest, près du rond-point
Junto a Good Pharm|Рядом с Good Pharm|À côté de Good Pharm
Plaza Yad LaBanim|Площадь Яд ле-Баним|Place Yad LaBanim
Cruce norte, lado sureste|Северный перекрёсток, юго-восточная сторона|Carrefour nord, côté sud-est
Plaza de juegos, junto a Rabbi Akiva|Детская площадка, рядом с улицей Рабби Акива|Aire de jeux, près de Rabbi Akiva
Entrada al barrio Ariel Sharon|Въезд в район Ариэль Шарон|Entrée du quartier Ariel Sharon
Cerca de la guardería, barrio Ariel Sharon|Рядом с детскими яслями, район Ариэль Шарон|Près de la crèche, quartier Ariel Sharon
Cruce norte, lado noreste|Северный перекрёсток, северо-восточная сторона|Carrefour nord, côté nord-est
Parque del Corazón|Парк ха-Лев («Сердце»)|Parc du Cœur
En el cruce|На перекрёстке|Au carrefour
Cerca del cruce con Adamit|Рядом с перекрёстком с улицей Адамит|Près du carrefour avec Adamit
Estacionamiento del parque Yavne|Парковка парка Явне|Parking du parc Yavne
Lado sur, junto a la rambla del tren|Южная сторона, рядом с аллеей вдоль железной дороги|Côté sud, près de la promenade du chemin de fer
Junto al complejo de edificios|Рядом с жилым комплексом|Près de l’ensemble d’immeubles
Lado oeste|Западная сторона|Côté ouest
Lado este|Восточная сторона|Côté est
Junto a la entrada de la escuela Ussishkin|Рядом со входом в школу Усышкин|Près de l’entrée de l’école Ussishkin
Parada de autobús, debajo del puente|Автобусная остановка под мостом|Arrêt de bus sous le pont
Hospital, junto a la parada de autobús|Больница, рядом с автобусной остановкой|Hôpital, près de l’arrêt de bus
Estacionamiento|Парковка|Parking
Junto al estacionamiento sur de Sokolov|Рядом с южной парковкой Соколов|Près du parking sud de Sokolov
Rambla del tren|Аллея вдоль железной дороги|Promenade du chemin de fer
Sendero HaKalanit, rambla del canal|Тропа Ха-Каланит, аллея вдоль канала|Sentier HaKalanit, promenade du canal
Cerca de Adamit, rambla norte|Рядом с улицей Адамит, северная набережная|Près d’Adamit, promenade nord
Salida del estacionamiento de la rambla|Выезд с парковки набережной|Sortie du parking de la promenade
Rambla norte, junto a la fábrica Iscar Blades|Северная набережная, рядом с заводом Iscar Blades|Promenade nord, près de l’usine Iscar Blades
Rambla norte, junto a la plaza, Boymel-Achziv|Северная набережная, рядом с площадью, Боймель-Ахзив|Promenade nord, près de la place, Boymel-Achziv
Cerca del parque de diversiones|Рядом с луна-парком|Près du parc d’attractions
Cerca del centro comercial|Рядом с торговым центром|Près du centre commercial
Cerca de la fábrica de mármol|Рядом с мраморным заводом|Près de la marbrerie
Cerca del centro comercial Star|Рядом с торговым центром «Стар»|Près du centre commercial Star
Zona industrial norte|Северная промзона|Zone industrielle nord
Zona industrial norte, junto a un depósito logístico|Северная промзона, рядом с логистическим складом|Zone industrielle nord, près d’un entrepôt logistique
Parada de autostop hacia el sur|Место для автостопа, в сторону юга|Arrêt d’auto-stop, direction sud
Cerca de la gasolinera Paz|Рядом с заправкой «Паз»|Près de la station-service Paz'''
def tabla(x):
  d={}
  for l in x.split('\n'):
    es,*v=l.split('|');assert es not in d,('repetida',es);assert len(v) in(2,3) and v[0] and v[1],l;d[es]=v+['']*(3-len(v))
  return d
N,M=tabla(NEG),tabla(MIG);usadas=set()
def mas(es,d=N):usadas.add(es);return d[es][:2]
