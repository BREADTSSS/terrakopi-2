(function () {
  'use strict';

  const STORAGE_KEY = 'terrakopi_lang';
  const SUPPORTED_LANGS = ['en', 'id'];

  const DICTIONARY = {
    en: {
      meta: {
        title: 'TerraKopi | Indonesian Single-Origin Coffee and Manual Brew Gear',
        description: 'Weekly small-batch Indonesian single-origin Arabica coffee from Toraja, Gayo, and Kintamani alongside handcrafted stoneware ceramic drippers and gooseneck kettles.'
      },
      a11y: {
        skipToMain: 'Skip to main content',
        brandHome: 'TerraKopi Home',
        primaryNav: 'Primary navigation',
        mobileNav: 'Mobile navigation',
        switchToId: 'Switch language to Bahasa Indonesia',
        switchToEn: 'Switch language to English',
        closeDialog: 'Close dialog',
        closeBag: 'Close brew bag',
        filterCategories: 'Filter products by category',
        originsAside: 'Indonesian coffee origins',
        decreaseQty: 'Decrease quantity of {name}',
        increaseQty: 'Increase quantity of {name}'
      },
      nav: {
        about: 'About Us',
        products: 'Products',
        updates: 'Updates',
        cta: 'Shop Fresh Roast',
        menu: 'Menu'
      },
      hero: {
        titleStart: 'Indonesian single-origin coffee, ',
        titleAccent: 'poured clear',
        titleEnd: ' at your desk.',
        subtitle: 'We roast traceable Toraja, Gayo, and Kintamani Arabica in weekly small batches and pair every lot with stoneware ceramic drippers and balanced gooseneck kettles. Brew a calm, cafe-clarity cup between work sessions without leaving your workspace.',
        primaryCta: 'Shop Fresh Roast',
        secondaryCta: 'Browse Brew Gear',
        metaRoastLabel: 'Roast cycle:',
        metaRoastValue: ' Every Tuesday',
        metaOriginsLabel: 'Origins:',
        metaOriginsValue: ' Toraja, Gayo, Kintamani',
        metaToolsLabel: 'Tools:',
        metaToolsValue: ' Stoneware and Steel',
        captionTitle: 'Deskside Pour-Over Setup',
        captionDetail: 'Toraja Sapan 250g, Dripper 02, 600ml Kettle',
        imageAlt: 'Handcrafted speckled cream stoneware ceramic dripper on a glass carafe, matte deep-navy gooseneck kettle mid-pour, and a TerraKopi single-origin coffee bag on warm stone'
      },
      features: {
        srHeading: 'Core benefits of TerraKopi',
        item1Title: 'Weekly Small-Batch Roasts',
        item1Desc: 'Every bag is roasted on Tuesdays to light-medium filter profiles and stamped with its roast date so aromatics stay bright through your workweek.',
        item2Title: 'Traceable Highland Lots',
        item2Desc: 'We source direct washed and natural micro-lots from North Toraja, Aceh Gayo, and Bali Kintamani farms above 1,450 meters.',
        item3Title: 'Tactile Manual Brew Gear',
        item3Desc: 'High-fire stoneware drippers hold heat steadily while narrow gooseneck spouts give predictable flow control for repeatable three-minute pours.'
      },
      about: {
        kicker: 'About Us',
        title: 'From Indonesian highland mills to quiet desk rituals',
        p1: 'TerraKopi started with a practical observation: people who care about typography, code, and craft often settle for stale office coffee because manual brewing feels fussy.',
        p2: 'We bridge traceable Indonesian Arabica producers with minimalist ceramic and stainless tools built for daily repetition. Each bean lot ships with a straightforward 1:16 water ratio so your morning pour takes three minutes and tastes clean from first sip to last.',
        p3: 'No subscription traps or crowded menus. Just three rotating archipelago origins and the two vessels needed to brew them cleanly.',
        ledgerTitle: 'Current Harvest Ledger',
        torajaNotes: 'Washed process. Dark cacao, roasted hazelnut, crisp tamarind.',
        gayoNotes: 'Wet-hulled highland lot. Sweet cedar spice, dried fig, clean finish.',
        kintamaniNotes: 'Raised-bed natural. Candied mandarin, jasmine tea, bright acidity.'
      },
      catalog: {
        kicker: 'Product Showcase',
        title: 'Fresh roasts and manual brew gear',
        lead: 'Catalog items sync directly with browser localStorage. Updates saved in the Admin Dashboard appear here immediately.',
        filterAll: 'All',
        filterBeans: 'Single-Origin Beans',
        filterGear: 'Brew Gear',
        bagLabel: 'Brew Bag',
        addToBag: 'Add to Bag',
        addToBrewBag: 'Add to Brew Bag',
        viewNotes: 'View Notes',
        loading: 'Loading fresh roast lots and brew gear...',
        errorTitle: 'Catalog storage needs recovery',
        errorAction: 'Restore Default Catalog',
        emptyFilteredTitle: 'No items in "{category}"',
        emptyFilteredDetail: 'Clear the active category filter to view all roasts and brew gear.',
        emptyFilteredAction: 'Show All Products',
        emptyAllTitle: 'No products in the catalog yet',
        emptyAllDetail: 'All demo products were deleted in the Admin Dashboard. Restore demo items or add a new product in admin.html.',
        emptyAllAction: 'Restore Demo Catalog',
        toastRestored: 'Default TerraKopi demo catalog restored.',
        toastDemoRestored: 'Demo products restored.'
      },
      category: {
        beans: 'Single-Origin Beans',
        gear: 'Brew Gear'
      },
      postCategory: {
        roastLog: 'Roast Log',
        brewGuide: 'Brew Guide',
        originNote: 'Origin Note'
      },
      updates: {
        kicker: 'Microblog and Latest Updates',
        title: 'Roast logs, kiln batches, and brew notes',
        lead: 'Short notes from the roastery and ceramics studio, editable from the Admin Dashboard.',
        readUpdate: 'Read Update',
        loading: 'Loading latest roastery updates...',
        errorTitle: 'Microblog storage could not be read',
        errorAction: 'Restore Demo Updates',
        emptyTitle: 'No updates published yet',
        emptyDetail: 'Publish a roast log or brew guide from the Admin Dashboard, or restore the starter notes.',
        emptyAction: 'Restore Starter Updates',
        modalFooterNote: 'Published via TerraKopi client-side demo microblog. Edit or remove entries in admin.html.',
        toastRestored: 'Demo microblog updates restored.',
        toastStarterRestored: 'Starter updates restored.'
      },
      social: {
        kicker: 'Sample Reader Notes',
        title: 'How desk brewers use TerraKopi',
        demoBadge: 'Demonstration Content',
        demoNotice: 'The three customer stories below are realistic sample placeholders created for storefront layout demonstration, not verified customer reviews.',
        q1: '"Toraja Sapan stays sweet even when a design review runs long and my mug cools down. The stoneware dripper holds heat far better than my old plastic cone."',
        r1: 'Product Designer, Remote (Demo Sample)',
        q2: '"The 600ml kettle sits right beside my monitor without crowding the desk. Three minutes with the 1:16 Gayo recipe resets my head before afternoon debugging."',
        r2: 'Frontend Engineer, Jakarta (Demo Sample)',
        q3: '"Having Kintamani roasted on Tuesday and delivered with exact grind and water targets took the guesswork out of switching from espresso pods to pour-over."',
        r3: 'Independent Brand Strategist (Demo Sample)'
      },
      footer: {
        brandNote: 'Indonesian single-origin Arabica coffee and stoneware manual brew tools for calm home workspaces.',
        navHeading: 'Navigation',
        navAbout: 'About Us',
        navProducts: 'Products',
        navUpdates: 'Latest Updates',
        navAdmin: 'Admin Dashboard (Demo)',
        contactHeading: 'Contact (Demo)',
        studio: 'Roastery Studio: Bandung, West Java',
        dispatch: 'Roast dispatch: Wednesdays, 09:00 WIB',
        copyright: '© 2026 TerraKopi Demo Storefront. All product and review entries are demonstration content.'
      },
      modal: {
        close: 'Close'
      },
      cart: {
        title: 'Your Brew Bag',
        subtotal: 'Demo Subtotal',
        checkout: 'Complete Demo Order',
        disclaimer: 'Demonstration storefront only. No payment or personal data is collected.',
        emptyTitle: 'Your Brew Bag is empty',
        emptyDetail: 'Choose a single-origin bag or manual brew tool from the catalog to test the bag flow.',
        qtyPrefix: 'Qty: ',
        remove: 'Remove',
        toastAdded: 'Added {name} to your Brew Bag.',
        toastOrdered: 'Order {id} submitted locally. View or approve it in Admin Dashboard.',
        orderSaveError: 'Could not save your demo order to browser storage.',
        orderConfirmedBadge: 'Demo Order Submitted',
        orderThankYouTitle: 'Thank you for your order!',
        orderThankYouBody: 'Your demonstration pour-over order has been saved locally and queued as Pending in the Admin Dashboard.',
        orderIdLabel: 'Order ID',
        orderStatusLabel: 'Status',
        orderStatusPending: 'Pending',
        orderSummaryHeading: 'Order Summary',
        orderTotalLabel: 'Total',
        continueShopping: 'Continue Shopping'
      },
      scene: {
        statusPrefix: '3D Backdrop: ',
        initializing: 'Initializing',
        webglFallback: 'WebGL Fallback',
        canvasFallback: '2D Fallback',
        pause: 'Pause 3D Motion',
        resume: 'Resume 3D Motion',
        reducedActive: 'Reduced Motion Active'
      }
    },
    id: {
      meta: {
        title: 'TerraKopi | Kopi Single-Origin Nusantara dan Alat Seduh Manual',
        description: 'Kopi Arabika single-origin Indonesia sangrai segar mingguan dari Toraja, Gayo, dan Kintamani bersama dripper keramik stoneware buatan tangan dan ketel gooseneck presisi.'
      },
      a11y: {
        skipToMain: 'Langsung ke konten utama',
        brandHome: 'Beranda TerraKopi',
        primaryNav: 'Navigasi utama',
        mobileNav: 'Navigasi seluler',
        switchToId: 'Ganti bahasa ke Bahasa Indonesia',
        switchToEn: 'Switch language to English',
        closeDialog: 'Tutup dialog',
        closeBag: 'Tutup tas seduh',
        filterCategories: 'Saring produk berdasarkan kategori',
        originsAside: 'Asal panen kopi Indonesia',
        decreaseQty: 'Kurangi jumlah {name}',
        increaseQty: 'Tambah jumlah {name}'
      },
      nav: {
        about: 'Tentang Kami',
        products: 'Produk',
        updates: 'Catatan',
        cta: 'Pesan Sangrai Segar',
        menu: 'Menu'
      },
      hero: {
        titleStart: 'Kopi single-origin Nusantara, ',
        titleAccent: 'diseduh jernih',
        titleEnd: ' di meja kerjamu.',
        subtitle: 'Kami menyangrai Arabika Toraja, Gayo, dan Kintamani yang terlacaki dalam batch kecil setiap pekan, ditemani dripper keramik stoneware dan ketel gooseneck yang seimbang. Nikmati seduhan jernih setara kedai kopi di sela jam fokus tanpa meninggalkan ruang kerjamu.',
        primaryCta: 'Pesan Sangrai Segar',
        secondaryCta: 'Lihat Alat Seduh',
        metaRoastLabel: 'Jadwal sangrai:',
        metaRoastValue: ' Setiap Selasa',
        metaOriginsLabel: 'Asal panen:',
        metaOriginsValue: ' Toraja, Gayo, Kintamani',
        metaToolsLabel: 'Peralatan:',
        metaToolsValue: ' Stoneware dan Baja',
        captionTitle: 'Set Pour-Over Meja Kerja',
        captionDetail: 'Toraja Sapan 250g, Dripper 02, Ketel 600ml',
        imageAlt: 'Dripper keramik stoneware krem berbintik di atas server kaca, ketel gooseneck biru tua matte yang menuang air panas, dan kemasan kopi single-origin TerraKopi di atas permukaan batu hangat'
      },
      features: {
        srHeading: 'Keunggulan utama TerraKopi',
        item1Title: 'Sangrai Batch Kecil Mingguan',
        item1Desc: 'Setiap kemasan disangrai setiap Selasa dengan profil filter light-medium dan dicap tanggal sangrai agar aromanya tetap hidup sepanjang pekan kerja.',
        item2Title: 'Lot Dataran Tinggi Terlacaki',
        item2Desc: 'Kami mengambil mikro-lot proses cuci dan natural langsung dari kebun Toraja Utara, Aceh Gayo, dan Kintamani Bali di atas 1.450 mdpl.',
        item3Title: 'Alat Seduh Manual yang Nyaman',
        item3Desc: 'Dripper stoneware bakar tinggi menjaga suhu seduhan tetap stabil, sementara leher angsa ramping memberi aliran air yang tenang untuk seduhan tiga menit.'
      },
      about: {
        kicker: 'Tentang Kami',
        title: 'Dari kebun dataran tinggi Indonesia ke ritual seduh yang tenang',
        p1: 'TerraKopi lahir dari kebiasaan sederhana: banyak pekerja kreatif, desainer, dan developer terpaksa meminum kopi kantor yang sudah hambar karena seduh manual terasa merepotkan.',
        p2: 'Kami menjembatani produsen Arabika Indonesia yang terlacaki dengan alat keramik dan baja minimalis untuk rutinitas harian. Setiap lot biji disertai panduan rasio air 1:16 yang lugas agar seduhan pagi selesai dalam tiga menit dengan rasa bersih sampai tegukan terakhir.',
        p3: 'Tanpa ikatan langganan atau daftar menu yang membingungkan. Cukup tiga asal panen Nusantara bergiliran dan dua alat utama untuk menyeduhnya dengan presisi.',
        ledgerTitle: 'Catatan Panen Saat Ini',
        torajaNotes: 'Proses cuci (washed). Kakao gelap, hazelnut panggang, asam jawa segar.',
        gayoNotes: 'Lot giling basah dataran tinggi. Rempah kayu manis lembut, buah ara kering, akhir rasa bersih.',
        kintamaniNotes: 'Proses natural di para-para. Manisan jeruk mandarin, teh melati, keasaman cerah.'
      },
      catalog: {
        kicker: 'Katalog Produk',
        title: 'Sangrai segar dan alat seduh manual',
        lead: 'Daftar produk tersinkron langsung dengan localStorage peramban. Perubahan dari Dasbor Admin langsung tampil di sini.',
        filterAll: 'Semua',
        filterBeans: 'Biji Single-Origin',
        filterGear: 'Alat Seduh',
        bagLabel: 'Tas Seduh',
        addToBag: 'Tambah ke Tas',
        addToBrewBag: 'Masukkan ke Tas Seduh',
        viewNotes: 'Lihat Catatan',
        loading: 'Memuat lot sangrai segar dan alat seduh...',
        errorTitle: 'Penyimpanan katalog perlu dipulihkan',
        errorAction: 'Pulihkan Katalog Bawaan',
        emptyFilteredTitle: 'Belum ada item di kategori "{category}"',
        emptyFilteredDetail: 'Hapus filter kategori aktif untuk melihat semua kopi dan alat seduh.',
        emptyFilteredAction: 'Tampilkan Semua Produk',
        emptyAllTitle: 'Belum ada produk di katalog',
        emptyAllDetail: 'Seluruh produk demo telah dihapus dari Dasbor Admin. Pulihkan data demo atau tambahkan produk baru di admin.html.',
        emptyAllAction: 'Pulihkan Katalog Demo',
        toastRestored: 'Katalog demo bawaan TerraKopi berhasil dipulihkan.',
        toastDemoRestored: 'Produk demo berhasil dipulihkan.'
      },
      category: {
        beans: 'Biji Single-Origin',
        gear: 'Alat Seduh'
      },
      postCategory: {
        roastLog: 'Catatan Sangrai',
        brewGuide: 'Panduan Seduh',
        originNote: 'Catatan Panen'
      },
      updates: {
        kicker: 'Mikroblog dan Kabar Terbaru',
        title: 'Catatan sangrai, pembakaran kiln, dan resep seduh',
        lead: 'Kabar singkat dari ruang sangrai dan studio keramik, dapat disunting langsung dari Dasbor Admin.',
        readUpdate: 'Baca Catatan',
        loading: 'Memuat catatan terbaru dari ruang sangrai...',
        errorTitle: 'Data mikroblog tidak dapat dibaca',
        errorAction: 'Pulihkan Catatan Demo',
        emptyTitle: 'Belum ada catatan yang terbit',
        emptyDetail: 'Terbitkan catatan sangrai atau panduan seduh lewat Dasbor Admin, atau pulihkan catatan bawaan.',
        emptyAction: 'Pulihkan Catatan Bawaan',
        modalFooterNote: 'Diterbitkan lewat mikroblog demo sisi klien TerraKopi. Sunting atau hapus entri di admin.html.',
        toastRestored: 'Catatan mikroblog demo berhasil dipulihkan.',
        toastStarterRestored: 'Catatan bawaan berhasil dipulihkan.'
      },
      social: {
        kicker: 'Contoh Catatan Penyeduh',
        title: 'Cara penyeduh meja kerja menikmati TerraKopi',
        demoBadge: 'Konten Demonstrasi',
        demoNotice: 'Tiga cerita pelanggan di bawah ini adalah contoh ilustratif untuk demonstrasi tata letak toko, bukan ulasan pelanggan terverifikasi.',
        q1: '"Toraja Sapan tetap terasa manis meski diskusi desain berjalan panjang dan cangkir mulai dingin. Dripper stoneware menjaga panas jauh lebih baik daripada corong plastik lamaku."',
        r1: 'Desainer Produk, Kerja Jarak Jauh (Contoh Demo)',
        q2: '"Ketel 600ml muat rapi di samping monitor tanpa memenuhi meja. Tiga menit menyeduh Gayo dengan rasio 1:16 selalu menenangkan pikiran sebelum debugging sore."',
        r2: 'Frontend Engineer, Jakarta (Contoh Demo)',
        q3: '"Kintamani yang disangrai setiap Selasa lengkap dengan ukuran gilingan dan target air membuat peralihan dari kapsul espresso ke pour-over terasa mudah dipahami."',
        r3: 'Ahli Strategi Merek Independen (Contoh Demo)'
      },
      footer: {
        brandNote: 'Kopi Arabika single-origin Nusantara dan alat seduh keramik stoneware untuk ruang kerja rumah yang tenang.',
        navHeading: 'Navigasi',
        navAbout: 'Tentang Kami',
        navProducts: 'Produk',
        navUpdates: 'Kabar Terbaru',
        navAdmin: 'Dasbor Admin (Demo)',
        contactHeading: 'Kontak (Demo)',
        studio: 'Studio Sangrai: Bandung, Jawa Barat',
        dispatch: 'Pengiriman sangrai: Rabu, 09.00 WIB',
        copyright: '© 2026 Etalase Demo TerraKopi. Seluruh entri produk dan ulasan adalah konten demonstrasi.'
      },
      modal: {
        close: 'Tutup'
      },
      cart: {
        title: 'Tas Seduh Anda',
        subtotal: 'Subtotal Demo',
        checkout: 'Buat Pesanan Demo',
        disclaimer: 'Hanya etalase demonstrasi. Tidak ada pembayaran atau data pribadi yang diproses.',
        emptyTitle: 'Tas Seduh masih kosong',
        emptyDetail: 'Pilih kemasan biji single-origin atau alat seduh manual dari katalog untuk mencoba alur tas belanja.',
        qtyPrefix: 'Jumlah: ',
        remove: 'Hapus',
        toastAdded: '{name} ditambahkan ke Tas Seduh.',
        toastOrdered: 'Pesanan {id} tercatat secara lokal. Setujui pesanan di Dasbor Admin.',
        orderSaveError: 'Pesanan demo tidak dapat disimpan ke penyimpanan peramban.',
        orderConfirmedBadge: 'Pesanan Demo Tercatat',
        orderThankYouTitle: 'Terima kasih atas pesananmu!',
        orderThankYouBody: 'Pesanan demo kamu telah disimpan di peramban dan masuk ke antrean Menunggu pada Dasbor Admin.',
        orderIdLabel: 'Nomor Pesanan',
        orderStatusLabel: 'Status',
        orderStatusPending: 'Menunggu',
        orderSummaryHeading: 'Ringkasan Pesanan',
        orderTotalLabel: 'Total',
        continueShopping: 'Lanjutkan Belanja'
      },
      scene: {
        statusPrefix: 'Latar 3D: ',
        initializing: 'Menyiapkan',
        webglFallback: 'Cadangan WebGL',
        canvasFallback: 'Cadangan 2D',
        pause: 'Jeda Gerak 3D',
        resume: 'Lanjutkan Gerak 3D',
        reducedActive: 'Gerak Terkurangi Aktif'
      }
    }
  };

  // Seed translations keyed by built-in store.js IDs.
  // Admin edits are preserved by comparing stored values against the default English seed.
  const SEED_PRODUCTS = {
    'prod-toraja-sapan': {
      en: {
        name: 'Toraja Sapan Washed',
        origin: 'North Toraja, South Sulawesi (1,650 MASL)',
        weight: '250g Whole Bean',
        description: 'Weekly small-batch filter roast with dark cacao, roasted hazelnut, and a clean tamarind finish suited to V60 and flat-bottom drippers.'
      },
      id: {
        name: 'Toraja Sapan Washed',
        origin: 'Toraja Utara, Sulawesi Selatan (1.650 mdpl)',
        weight: '250g Biji Utuh',
        description: 'Sangrai filter batch kecil mingguan dengan karakter kakao gelap, hazelnut panggang, dan akhir rasa asam jawa yang jernih untuk V60 maupun flat-bottom dripper.'
      }
    },
    'prod-gayo-pantang': {
      en: {
        name: 'Aceh Gayo Pantang Musara',
        origin: 'Bener Meriah, Aceh (1,550 MASL)',
        weight: '250g Whole Bean',
        description: 'Wet-hulled highland Arabica offering sweet cedar spice, dried fig, and balanced body that stays clear as the cup cools at your desk.'
      },
      id: {
        name: 'Aceh Gayo Pantang Musara',
        origin: 'Bener Meriah, Aceh (1.550 mdpl)',
        weight: '250g Biji Utuh',
        description: 'Arabika dataran tinggi proses giling basah dengan aroma rempah cedar lembut, buah ara kering, dan bodi seimbang yang tetap jernih saat mendingin di meja kerja.'
      }
    },
    'prod-kintamani-citrus': {
      en: {
        name: 'Bali Kintamani Natural',
        origin: 'Bangli Highlands, Bali (1,450 MASL)',
        weight: '250g Whole Bean',
        description: 'Volcanic soil lot dried on raised beds, bringing candied mandarin, jasmine tea aromatics, and crisp morning acidity.'
      },
      id: {
        name: 'Bali Kintamani Natural',
        origin: 'Dataran Tinggi Bangli, Bali (1.450 mdpl)',
        weight: '250g Biji Utuh',
        description: 'Lot tanah vulkanik yang dijemur di atas para-para, menghadirkan manis jeruk mandarin, aroma teh melati, dan keasaman pagi yang renyah.'
      }
    },
    'prod-stoneware-dripper': {
      en: {
        name: 'Ribbed Stoneware Dripper 02',
        origin: 'Wheel-thrown Java stoneware, terracotta rim',
        weight: '1 to 2 Cups',
        description: 'High-fire speckled clay retains brew temperature evenly, with interior spiral ribs that prevent filter stall during slow pours.'
      },
      id: {
        name: 'Dripper Keramik Stoneware 02',
        origin: 'Keramik stoneware putar tangan Jawa, bibir terakota',
        weight: '1 hingga 2 Cangkir',
        description: 'Tanah liat berbintik bakar tinggi menjaga suhu seduhan tetap merata, dengan rusuk spiral di bagian dalam agar kertas filter tidak tersumbat saat dituang perlahan.'
      }
    },
    'prod-gooseneck-kettle': {
      en: {
        name: 'Counterbalance Gooseneck Kettle',
        origin: 'Matte 304 stainless steel, walnut grip',
        weight: '600ml Stovetop',
        description: 'Narrow spout geometry produces a steady vertical water stream for repeatable bloom saturation without wrist strain.'
      },
      id: {
        name: 'Ketel Gooseneck Seimbang 600ml',
        origin: 'Baja nirkarat 304 matte, gagang kayu walnut',
        weight: '600ml Kompor',
        description: 'Geometri corong ramping menghasilkan aliran air vertikal yang tenang untuk saturasi bloom yang konsisten tanpa melelahkan pergelangan tangan.'
      }
    }
  };

  const SEED_POSTS = {
    'post-roast-schedule': {
      en: {
        title: 'Tuesday Roast Window: Toraja Lot 14 Now Packing',
        excerpt: 'This week we dropped Toraja Sapan at 203 C with 14.5% development time to keep the cacao sweetness clear for filter brewing. Rest bags 5 days before opening.'
      },
      id: {
        title: 'Jadwal Sangrai Selasa: Toraja Lot 14 Mulai Dikemas',
        excerpt: 'Pekan ini kami menurunkan Toraja Sapan di suhu 203 C dengan development time 14,5% agar manis kakao tetap jernih untuk seduh filter. Istirahatkan kemasan 5 hari sebelum diseduh.'
      }
    },
    'post-desk-recipe': {
      en: {
        title: 'A 3-Minute 1:16 Pour-Over Recipe Between Standups',
        excerpt: 'Use 15g medium-fine Gayo beans and 240g water at 93 C. Bloom 45g for 35 seconds, then pour in two gentle concentric stages finishing around 2:45.'
      },
      id: {
        title: 'Resep Pour-Over 1:16 Tiga Menit di Sela Standup',
        excerpt: 'Gunakan 15g biji Gayo gilingan sedang-halus dan 240g air bersuhu 93 C. Bloom 45g selama 35 detik, lalu tuang memutar dalam dua tahap lembut hingga selesai sekitar 2:45.'
      }
    },
    'post-kiln-batch': {
      en: {
        title: 'Winter Stoneware Kiln Firing Complete in Yogyakarta',
        excerpt: 'Forty new 02 cone drippers finished reduction firing this week. Each piece shows slight natural iron flecking from local clay bodies.'
      },
      id: {
        title: 'Pembakaran Kiln Stoneware Terbaru Selesai di Yogyakarta',
        excerpt: 'Empat puluh dripper kerucut ukuran 02 selesai melewati pembakaran reduksi pekan ini. Setiap keping membawa bintik mineral besi alami dari tanah liat setempat.'
      }
    }
  };

  function readStoredLang() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED_LANGS.includes(saved)) {
        return saved;
      }
    } catch (err) {
      // Fall back to default English if localStorage is unavailable.
    }
    return 'en';
  }

  let currentLang = readStoredLang();

  function lookup(lang, key) {
    const parts = String(key || '').split('.');
    let node = DICTIONARY[lang];
    for (let i = 0; i < parts.length; i += 1) {
      if (!node || typeof node !== 'object') {
        return null;
      }
      node = node[parts[i]];
    }
    return typeof node === 'string' ? node : null;
  }

  function t(key, params) {
    let text = lookup(currentLang, key);
    if (text === null) {
      text = lookup('en', key);
    }
    if (text === null) {
      return '';
    }
    if (params && typeof params === 'object') {
      Object.keys(params).forEach(function (name) {
        text = text.replace(new RegExp('\\{' + name + '\\}', 'g'), String(params[name]));
      });
    }
    return text;
  }

  function translateCategory(rawCategory) {
    if (rawCategory === 'Single-Origin Beans') {
      return t('category.beans');
    }
    if (rawCategory === 'Brew Gear') {
      return t('category.gear');
    }
    return rawCategory;
  }

  function translatePostCategory(rawCategory) {
    if (rawCategory === 'Roast Log') {
      return t('postCategory.roastLog');
    }
    if (rawCategory === 'Brew Guide') {
      return t('postCategory.brewGuide');
    }
    if (rawCategory === 'Origin Note') {
      return t('postCategory.originNote');
    }
    return rawCategory;
  }

  function resolveSeedField(seedEntry, fieldName, storedValue) {
    if (!seedEntry || !seedEntry.en || !seedEntry[currentLang]) {
      return storedValue;
    }
    // Only apply seed localization when the field has not been customized in admin.html.
    if (storedValue === seedEntry.en[fieldName] && typeof seedEntry[currentLang][fieldName] === 'string') {
      return seedEntry[currentLang][fieldName];
    }
    return storedValue;
  }

  function localizeProduct(product) {
    if (!product || typeof product !== 'object') {
      return product;
    }
    const seedEntry = SEED_PRODUCTS[product.id];
    return Object.assign({}, product, {
      name: resolveSeedField(seedEntry, 'name', product.name),
      origin: resolveSeedField(seedEntry, 'origin', product.origin),
      weight: resolveSeedField(seedEntry, 'weight', product.weight),
      description: resolveSeedField(seedEntry, 'description', product.description),
      categoryLabel: translateCategory(product.category)
    });
  }

  function localizePost(post) {
    if (!post || typeof post !== 'object') {
      return post;
    }
    const seedEntry = SEED_POSTS[post.id];
    return Object.assign({}, post, {
      title: resolveSeedField(seedEntry, 'title', post.title),
      excerpt: resolveSeedField(seedEntry, 'excerpt', post.excerpt),
      categoryLabel: translatePostCategory(post.category)
    });
  }

  function syncToggleButtons() {
    const buttons = document.querySelectorAll('[data-lang-toggle]');
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-label', currentLang === 'en' ? t('a11y.switchToId') : t('a11y.switchToEn'));
      btn.setAttribute('aria-pressed', currentLang === 'id' ? 'true' : 'false');
      const opts = btn.querySelectorAll('[data-lang-opt]');
      opts.forEach(function (opt) {
        const isCurrent = opt.getAttribute('data-lang-opt') === currentLang;
        opt.classList.toggle('is-active', isCurrent);
      });
    });
  }

  function applyTranslations(root) {
    const scope = root || document;
    document.documentElement.lang = currentLang;

    const pageTitle = t('meta.title');
    if (pageTitle) {
      document.title = pageTitle;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      const descText = t('meta.description');
      if (descText) {
        metaDesc.setAttribute('content', descText);
      }
    }

    // Apply plain text translations strictly via textContent to prevent XSS.
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const translated = t(key);
      if (translated) {
        el.textContent = translated;
      }
    });

    scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      const translated = t(key);
      if (translated) {
        el.setAttribute('placeholder', translated);
      }
    });

    scope.querySelectorAll('[data-i18n-aria-label]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-aria-label');
      const translated = t(key);
      if (translated) {
        el.setAttribute('aria-label', translated);
      }
    });

    scope.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-alt');
      const translated = t(key);
      if (translated) {
        el.setAttribute('alt', translated);
      }
    });

    syncToggleButtons();
  }

  function setLang(nextLang) {
    if (!SUPPORTED_LANGS.includes(nextLang)) {
      return currentLang;
    }
    currentLang = nextLang;
    try {
      window.localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (err) {
      // Keep language in memory if localStorage write is restricted.
    }
    applyTranslations(document);
    window.dispatchEvent(new CustomEvent('terrakopi:langchange', { detail: { lang: currentLang } }));
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === 'en' ? 'id' : 'en');
  }

  function getLang() {
    return currentLang;
  }

  function init() {
    applyTranslations(document);
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.addEventListener('click', toggleLang);
    });

    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY) {
        const externalLang = readStoredLang();
        if (externalLang !== currentLang) {
          currentLang = externalLang;
          applyTranslations(document);
          window.dispatchEvent(new CustomEvent('terrakopi:langchange', { detail: { lang: currentLang } }));
        }
      }
    });
  }

  window.TerraKopiI18n = {
    STORAGE_KEY: STORAGE_KEY,
    getLang: getLang,
    setLang: setLang,
    toggleLang: toggleLang,
    t: t,
    translateCategory: translateCategory,
    translatePostCategory: translatePostCategory,
    localizeProduct: localizeProduct,
    localizePost: localizePost,
    applyTranslations: applyTranslations
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
