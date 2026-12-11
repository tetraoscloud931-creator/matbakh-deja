package com.matbkhdeja.app.data;

import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.model.Category;
import com.matbkhdeja.app.data.model.FaqItem;
import com.matbkhdeja.app.data.model.Feast;
import com.matbkhdeja.app.data.model.TimeSlot;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * The single seed of truth, reconciled from the React storefront's menu/feasts/FAQ data.
 */
public final class SeedData {

    public static final String WHATSAPP_NUMBER = "201038856644";
    public static final String PHONE_DISPLAY = "01038856644";
    public static final int BOOKING_WINDOW_HOURS = 48;

    public static final String STATUS_NEW = "new";
    public static final String STATUS_PREP = "prep";
    public static final String STATUS_DONE = "done";

    public static final String DEFAULT_WA_TEMPLATE =
            "أهلاً يا {name} 🌸\n"
                    + "تم استلام طلبك من مطبخ ديجا (Matbkh Deja):\n\n"
                    + "{items}\n\n"
                    + "الإجمالي التقريبي: {total} جنيه\n"
                    + "ميعاد الاستلام: {date}\n\n"
                    + "مريم هتتواصل معاكي حالاً لتأكيد الطلب والتوصيل ❤️";

    public static final String[] CAIRO_AREAS = {
            "مدينة نصر (Nasr City)",
            "مصر الجديدة (Heliopolis)",
            "التجمع / القاهرة الجديدة (New Cairo)",
            "المعادي (Maadi)",
            "الزمالك / الدقي / المهندسين",
            "الشيخ زايد / 6 أكتوبر",
            "منطقة أخرى بالقاهرة"
    };

    private SeedData() {
    }

    public static List<Category> categories() {
        return Arrays.asList(
                new Category("grills", "الوجبات الجاهزة والمشويات", "Ready Meals & Charcoal Grills",
                        "وجبات مشبعة ومشويات متبلة على أصولها — جاهزة للتقديم الساخن.",
                        "Hearty individual meals, charcoal grills, and family platters."),
                new Category("casseroles", "الطواجن والصواني والأطباق الرئيسية", "Casseroles, Baked Trays & Main Dishes",
                        "طواجن وصواني بيتي وأطباق رئيسية مطهوة بالكامل من اللحوم البلدي والدجاج الفريش.",
                        "Fully cooked homemade casseroles, stuffed pastries, and main dishes."),
                new Category("frozen", "المجمدات والتتبيلات الجاهزة", "Frozen & Marinated Ready-to-Cook",
                        "لحوم بلدي ودجاج فريش متبلة ومجهزة على التسوية مباشرة.",
                        "Baladi meats and fresh chicken, pre-marinated and ready to cook."),
                new Category("cooking", "خدمات التسوية", "Home Cooking Services",
                        "نستلم منك ونقوم بالتسوية الاحترافية بحجز مسبق 48 ساعة على الأقل.",
                        "Expert roasting services with at least 48 hours advance booking."),
                new Category("desserts", "الحلويات المنزلية", "Signature Homemade Desserts",
                        "حلويات مطبخ ديجا الشهيرة — تُحضّر طازجة بالطلب.",
                        "Matbkh Deja's signature desserts, baked fresh to order.")
        );
    }

    public static List<TimeSlot> timeSlots() {
        return Arrays.asList(
                new TimeSlot("morning", "الصباح", "Morning", "10 ص – 1 م", "10am – 1pm", 10),
                new TimeSlot("afternoon", "الظهر", "Afternoon", "1 م – 4 م", "1pm – 4pm", 13),
                new TimeSlot("evening", "المساء", "Evening", "4 م – 7 م", "4pm – 7pm", 16),
                new TimeSlot("night", "الليل", "Night", "7 م – 10 م", "7pm – 10pm", 19)
        );
    }

    public static TimeSlot slot(String id) {
        for (TimeSlot slot : timeSlots()) {
            if (slot.id.equals(id)) return slot;
        }
        return timeSlots().get(1);
    }

    public static List<MenuItemEntity> menu() {
        List<MenuItemEntity> items = new ArrayList<>();

        add(items, "g1", "grills", "وجبة أرز بسمتي + ربع فرخة", "Basmati Rice Meal + Quarter Chicken", 110, "وجبة فردية", "Single Meal");
        add(items, "g2", "grills", "أرز بسمتي + كفتة", "Basmati Rice + Kofta Meal", 150, "وجبة فردية", "Single Meal");
        add(items, "g3", "grills", "نص فرخة مندي + أرز بسمتي", "Half Mandi Chicken + Basmati Rice", 270, "وجبة", "Platter");
        add(items, "g4", "grills", "نص فرخة تكا على الفحم + أرز بسمتي", "Half Charcoal Tikka Chicken + Basmati Rice", 270, "وجبة", "Platter");
        MenuItemEntity g5 = add(items, "g5", "grills", "فرخة مشوية مندي + أرز بسمتي (تكفي 4 أفراد)", "Whole Roasted Mandi Chicken + Basmati Rice (Serves 4)", 550, "تكفي 4 أفراد", "Serves 4");
        g5.bestSeller = true;
        add(items, "g6", "grills", "فرخة تكا على الفحم", "Whole Charcoal Tikka Chicken", 400, "فرخة كاملة", "Whole Chicken");
        add(items, "g7", "grills", "كيلو كفتة حاتي مشوية بالفرن", "1 Kg Oven-Roasted Hati Kofta", 520, "كيلو", "1 Kg");
        add(items, "g8", "grills", "كيلو كفتة حاتي على الفحم", "1 Kg Charcoal-Grilled Hati Kofta", 640, "كيلو", "1 Kg");
        add(items, "g9", "grills", "رغيف حواوشي + طحينة", "Hawawshi Loaf + Tahini", 110, "رغيف", "1 Loaf");
        add(items, "g10", "grills", "كيلو حواوشي مستوي (6 أرغفة)", "1 Kg Cooked Hawawshi (6 Loaves)", 600, "6 أرغفة", "6 Loaves");
        MenuItemEntity g11 = add(items, "g11", "grills", "أرز بسمتي (كيلو)", "Basmati Rice (1 Kg)", 220, "كيلو", "1 Kg");
        g11.hasNutsOption = true;

        MenuItemEntity c1 = add(items, "c1", "casseroles", "طاجن مكرونة بشاميل (فرد واحد)", "Macarona Béchamel Casserole (Single)", 120, "فرد واحد", "1 Person");
        c1.bestSeller = true;
        c1.artType = "bechamel";
        MenuItemEntity c2 = add(items, "c2", "casseroles", "طاجن مكرونة بشاميل (يكفي 5 أفراد)", "Macarona Béchamel Casserole (Serves 5)", 500, "يكفي 5 أفراد", "Serves 5");
        c2.artType = "bechamel";
        MenuItemEntity c3 = add(items, "c3", "casseroles", "صينية رقاق باللحمة (5–6 أفراد)", "Meat Roqaq Baked Tray (5–6 Persons)", 450, "5–6 أفراد", "5–6 Persons");
        c3.bestSeller = true;
        c3.artType = "roqaq";
        add(items, "c4", "casseroles", "صينية جلاش باللحمة (5–6 أفراد)", "Meat Goulash Baked Tray (5–6 Persons)", 500, "5–6 أفراد", "5–6 Persons");
        add(items, "c5", "casseroles", "كيلو كبدة إسكندراني بالخلطة", "1 Kg Spiced Alexandrian Liver", 650, "كيلو", "1 Kg");
        add(items, "c6", "casseroles", "كيلو سجق بالخلطة", "1 Kg Spiced Baladi Sausage", 620, "كيلو", "1 Kg");
        add(items, "c7", "casseroles", "كيلو شيش طاووق مستوي", "1 Kg Cooked Shish Tawook", 550, "كيلو", "1 Kg");
        add(items, "c8", "casseroles", "كيلو شاورما فراخ مستوي", "1 Kg Cooked Chicken Shawarma", 550, "كيلو", "1 Kg");
        add(items, "c9", "casseroles", "كيلو شاورما لحم مستوي", "1 Kg Cooked Beef Shawarma", 650, "كيلو", "1 Kg");
        add(items, "c10", "casseroles", "كيلو بيكاتا فراخ بالمشروم (يكفي 5 أفراد)", "1 Kg Chicken Mushroom Piccata (Serves 5)", 550, "يكفي 5 أفراد", "Serves 5");
        add(items, "c11", "casseroles", "كيلو دجاج سويت أند ساور", "1 Kg Sweet & Sour Chicken", 550, "كيلو", "1 Kg");
        add(items, "c12", "casseroles", "كيلو كباب حلة لحمة", "1 Kg Beef Kebab Halla", 650, "كيلو", "1 Kg");
        add(items, "c13", "casseroles", "كيلو داوود باشا مستوي", "1 Kg Cooked Dawood Basha Meatballs", 670, "كيلو", "1 Kg");

        add(items, "f1", "frozen", "فرخة متبلة بلدي للسلق", "Marinated Baladi Chicken for Boiling", 380, "فرخة بلدي", "Whole Baladi");
        add(items, "f2", "frozen", "فرخة متبلة للشوي مندي", "Marinated Chicken for Mandi Roasting", 300, "فرخة", "Whole Chicken");
        add(items, "f3", "frozen", "بانيه متبل للشوي", "Marinated Chicken Pane for Grilling", 360, "كيلو", "1 Kg");
        add(items, "f4", "frozen", "بانيه متبل للقلي", "Seasoned Chicken Pane for Frying", 380, "كيلو", "1 Kg");
        add(items, "f5", "frozen", "وراك متبلة للشوي", "Marinated Chicken Thighs for Grilling", 180, "كيلو", "1 Kg");
        add(items, "f6", "frozen", "دبابيس متبلة شوي", "Marinated Chicken Drumsticks for Grilling", 200, "كيلو", "1 Kg");
        add(items, "f7", "frozen", "شاورما دجاج متبلة", "Marinated Raw Chicken Shawarma", 400, "كيلو", "1 Kg");
        add(items, "f8", "frozen", "شاورما لحم متبلة", "Marinated Raw Beef Shawarma", 580, "كيلو", "1 Kg");
        add(items, "f9", "frozen", "شيش طاووق وراك متبل", "Marinated Thighs Shish Tawook", 380, "كيلو", "1 Kg");
        add(items, "f10", "frozen", "2 حمام محشي جامبو", "2 Jumbo Stuffed Pigeons", 450, "جوز حمام جامبو", "2 Jumbo Pigeons");
        add(items, "f11", "frozen", "برجر لحمة بلدي", "Baladi Beef Burgers", 460, "كيلو", "1 Kg");
        add(items, "f12", "frozen", "برجر دجاج", "Fresh Chicken Burgers", 400, "كيلو", "1 Kg");
        add(items, "f13", "frozen", "كفتة حاتي بلدي", "Baladi Hati Kofta (Ready to Grill)", 460, "كيلو", "1 Kg");
        add(items, "f14", "frozen", "كفتة دجاج", "Chicken Kofta (Ready to Grill)", 400, "كيلو", "1 Kg");
        add(items, "f15", "frozen", "كفتة داوود باشا", "Dawood Basha Meatballs (Ready to Cook)", 500, "كيلو", "1 Kg");
        add(items, "f16", "frozen", "سجق بقري بلدي", "Baladi Beef Sausage", 460, "كيلو", "1 Kg");
        add(items, "f17", "frozen", "حواوشي بلدي", "Baladi Hawawshi (Ready to Bake)", 420, "كيلو", "1 Kg");
        add(items, "f18", "frozen", "ممبار", "Stuffed Mombar", 330, "كيلو", "1 Kg");
        add(items, "f19", "frozen", "كفتة أرز", "Egyptian Rice Kofta", 420, "كيلو", "1 Kg");
        add(items, "f20", "frozen", "بفتيك جاهز للقلي", "Breaded Beef Escalope (Ready to Fry)", 570, "كيلو", "1 Kg");
        add(items, "f21", "frozen", "سامبوسك جبنة", "Cheese Sambousek", 340, "كيلو", "1 Kg");
        add(items, "f22", "frozen", "سامبوسك لحمة", "Minced Beef Sambousek", 420, "كيلو", "1 Kg");
        add(items, "f23", "frozen", "كبيبة شامي نصف مقلية", "Half-Fried Syrian Kobeba", 440, "كيلو", "1 Kg");
        add(items, "f24", "frozen", "محشي مشكل", "Mixed Stuffed Vegetables (Mahshi)", 220, "كيلو", "1 Kg");
        add(items, "f25", "frozen", "محشي كرنب", "Stuffed Cabbage Rolls", 210, "كيلو", "1 Kg");
        add(items, "f26", "frozen", "محشي ورق عنب", "Stuffed Vine Leaves (Warak Enab)", 240, "كيلو", "1 Kg");

        add(items, "s1", "cooking", "تسوية بط / رومي / ضاني (بالكيلو)", "Roasting Service: Duck / Turkey / Lamb (Per Kg)", 100, "بالكيلو", "Per Kg");
        add(items, "s2", "cooking", "تسوية كيلو محشي", "Cooking Service: 1 Kg Mahshi", 50, "كيلو", "1 Kg");
        add(items, "s3", "cooking", "تسوية كيلو مقليات", "Frying Service: 1 Kg Fried Items", 60, "كيلو", "1 Kg");

        add(items, "d1", "desserts", "براونيز الشوكولاتة الداكنة", "Dark Chocolate Brownies", null, "بوكس طازج", "Fresh Box");
        add(items, "d2", "desserts", "تيراميسو كلاسيك", "Classic Espresso Tiramisu", null, "طاجن / قوالب", "Tray / Cups");

        return items;
    }

    private static MenuItemEntity add(List<MenuItemEntity> items, String id, String category,
                                      String ar, String en, double price, String unitAr,
                                      String unitEn) {
        return add(items, id, category, ar, en, Double.valueOf(price), unitAr, unitEn);
    }

    private static MenuItemEntity add(List<MenuItemEntity> items, String id, String category,
                                      String ar, String en, Double price, String unitAr,
                                      String unitEn) {
        MenuItemEntity item = new MenuItemEntity(id, category, ar, en, price, unitAr, unitEn, items.size());
        items.add(item);
        return item;
    }

    public static List<Feast> feasts() {
        return Arrays.asList(
                new Feast("family-feast", "عزومة العيلة", "Family Feast", "4 – 6 أفراد", "4 – 6 Persons",
                        Arrays.asList(
                                new Feast.Line("g5", 1, "فرخة مشوية مندي + أرز بسمتي", "Whole Mandi Chicken + Basmati Rice", "(4 أفراد)", "(Serves 4)"),
                                new Feast.Line("c2", 1, "طاجن مكرونة بشاميل", "Macarona Béchamel Casserole", "(5 أفراد)", "(Serves 5)")
                        )),
                new Feast("meat-feast", "عزومة اللحمة", "Meat Lovers Feast", "5 – 6 أفراد", "5 – 6 Persons",
                        Arrays.asList(
                                new Feast.Line("c3", 1, "صينية رقاق باللحمة", "Meat Roqaq Baked Tray", "(5–6 أفراد)", "(5–6 Persons)"),
                                new Feast.Line("g7", 1, "كيلو كفتة حاتي مشوية بالفرن", "1 Kg Oven-Roasted Hati Kofta", null, null),
                                new Feast.Line("g11", 1, "أرز بسمتي كيلو", "Basmati Rice (1 Kg)", null, null)
                        )),
                new Feast("grill-feast", "عزومة المشويات", "Mixed Grill Feast", "6 – 8 أفراد", "6 – 8 Persons",
                        Arrays.asList(
                                new Feast.Line("c7", 1, "كيلو شيش طاووق مستوي", "1 Kg Cooked Shish Tawook", null, null),
                                new Feast.Line("g8", 1, "كيلو كفتة حاتي على الفحم", "1 Kg Charcoal-Grilled Hati Kofta", null, null),
                                new Feast.Line("g11", 1, "أرز بسمتي كيلو", "Basmati Rice (1 Kg)", null, null)
                        ))
        );
    }

    public static List<FaqItem> faqs() {
        return Arrays.asList(
                new FaqItem("لازم أحجز قبلها بقد إيه؟",
                        "الطلبات والتسويات بالحجز المسبق قبلها بـ 48 ساعة على الأقل لضمان تحضير اللحوم البلدي والدجاج الفريش بأعلى جودة.",
                        "How far in advance should I book?",
                        "Orders and cooking services require at least 48 hours advance booking so we can prepare fresh baladi meat and chicken."),
                new FaqItem("ينفع طلب خارج المنيو؟",
                        "أكيد! المنيو الأساسي شغال معانا طبيعي، وكمان لو في طلبات خاصة يتم الاتفاق عليها حتى لو خارج المنيو.",
                        "Can I request dishes outside the menu?",
                        "Yes! Our main menu is available as usual, and custom requests can be arranged even outside the menu."),
                new FaqItem("ينفع زبيب ومكسرات؟",
                        "ممكن إضافة زبيب ومكسرات حسب الطلب — اكتبلنا في الملاحظات أو اختارها من كارت الأرز البسمتي.",
                        "Can I add raisins and nuts?",
                        "Yes, raisins and nuts can be added on request — mention it in the notes or select it on the Basmati rice card."),
                new FaqItem("إزاي التوصيل والدفع؟",
                        "يتم تأكيد الطلب وتحديد التوصيل والدفع مع مريم على واتساب بعد إرسال الطلب.",
                        "How do delivery and payment work?",
                        "Order details, delivery, and payment are confirmed directly with Mariam on WhatsApp after sending your order.")
        );
    }
}
