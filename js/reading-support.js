// Reading and accessibility controls. | הקראה ואפשרויות נגישות.
/* Optional reading support. Original text is preserved; no network service is used. */
(function () {
    var pointedSentences = ["צַעַד 1", "צַעַד 2", "צַעַד 3", "מַמְשִׁיכִים לִלְמוֹד", "תַּצּוּגַת בְּדִיקָה בִּלְבַד – אֵין דִּוּוּחַ עַל הַשְׁלָמַת הָאֶתְגָּר.", "בְּדִיקָה זְמַנִּית: לְמָסַךְ הַסִּיּוּם", "יְצִיאָה מִתַּצּוּגַת הַבְּדִיקָה", "לִצְפִיָּה בַּסִּרְטוֹן", "כָּל הַכָּבוֹד! הָאֶתְגָּר הֻשְׁלַם!", "בְּדִיקָה", "תִּכְנוּן", "אֲרִיזָה לְשִׁמּוּשׁ חוֹזֵר", "צְעָדִים", "מִשְׂחָק", "טוֹפֶס", "כָּאן", "נִוּוּט וְהִתְקַדְּמוּת בַּלּוֹמְדָה", "מָקוֹם שָׁמוּר לַמִּשְׂחָק הֶחָדָשׁ", "הַמִּשְׂחָק הֶחָדָשׁ יוֹפִיעַ כָּאן", "בֵּינְתַיִם אֶפְשָׁר לְהַמְשִׁיךְ לַטֹּפֶס.", "לַטֹּפֶס!", "מָה לָמַדְנוּ?", "מָה אוֹרְזִים לְמָחָר?", "דִּילּוּג לְתוֹכֶן הַלְּמִידָה", "פְּתִיחָה", "הַפְעָלַת אַנִימַצְיָה", "עֲצִירַת אַנִימַצְיָה", "פָּתִיחַ", "הַצְּעָדִים", "הַמִּשְׂחָק", "הַשְּׁאֵלוֹן", "אֵיזֶה כֵּיף שֶׁהִגַּעְתָּ!", "בְּכָל יוֹם נִזְרָקוֹת לַפַּח אֲרוּחוֹת עֶשֶׂר רַבּוֹת וְגַם שַׂקִּיּוֹת נַיְילוֹן בְּכַמּוּיּוֹת גְּדוֹלוֹת.", "זְרִיקַת אוֹכֶל וַאֲרִיזוֹת חַד־פַּעֲמִיּוֹת", "לֹא רַק גּוֹרֶמֶת לְבִזְבּוּז, אֶלָּא גַּם פּוֹגַעַת בַּטֶּבַע וּבְבַעֲלֵי הַחַיִּים.", "בּוֹאוּ נַעֲשֶׂה שִׁינּוּי!", "הַיּוֹם נִלְמַד אֵיךְ לִשְׁמוֹר עַל הַסְּבִיבָה!", "וּנְגַלֶּה 3 צְעָדִים פְּשׁוּטִים לַהֲכָנַת אֲרוּחָה טְעִימָה וּמְזִינָה.", "הַדַּפְדְּפָן אֵינוֹ תּוֹמֵךְ בְּנַגַּן וִידֵאוֹ.", "תִּמְלוּל הַסִּרְטוֹן", "אֵיךְ מְכִינִים אֲרוּחַת עֶשֶׂר טְעִימָה וּמְבַזְבְּזִים פָּחוֹת? בּוֹאוּ נַכִּיר שְׁלוֹשָׁה צְעָדִים פְּשׁוּטִים!", "צַעַד רִאשׁוֹן - בּוֹדְקִים מָה יֵשׁ בַּבַּיִת. כְּמוֹ נַחְמָן, נִבְדּוֹק אֵילוּ מַאֲכָלִים כְּבָר יֵשׁ בַּמְּקָרֵר.", "רוֹנִי מָצְאָה לֶחֶם בָּאָרוֹן. אֵין צוֹרֶךְ לִקְנוֹת לֶחֶם חָדָשׁ!", "דָּנִיאֵל בּוֹחֵר תַּפּוּחַ שֶׁכְּבָר יֵשׁ בַּבַּיִת. כְּדַאי לְהִשְׁתַּמֵּשׁ בְּפֵירוֹת לִפְנֵי שֶׁהֵם מִתְקַלְקְלִים.", "צַעַד שֵׁנִי - בּוֹחֲרִים כַּמּוּת מַתְאִימָה. כְּמוֹ לִיאַן, נִיקַּח רַק אֶת מָה שֶׁנֹּאכַל.", "צַעַד שְׁלִישִׁי - בּוֹחֲרִים אֲרִיזָה רַב-פַּעֲמִית. נַחְמָן בּוֹחֵר תִּיק אוֹכֶל בִּמְקוֹם שַׂקִּית שֶׁנִּזְרֶקֶת לַפַּח.", "רוֹנִי אוֹרֶזֶת בְּקוּפְסָה רַב-פַּעֲמִית, שֶׁאֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהּ שׁוּב וָשׁוּב וְכָךְ לְצַמְצֵם פְּסוֹלֶת.", "אָז זִכְרוּ! בּוֹדְקִים מָה יֵשׁ, בּוֹחֲרִים כַּמּוּת מַתְאִימָה וְאוֹרְזִים בַּאֲרִיזָה רַב-פַּעֲמִית. עַכְשָׁיו תּוֹרְכֶם לְשַׂחֵק!", "בְּדִיקָה שֶׁל מָה שֶׁיֵּשׁ בַּבַּיִת", "בְּחִירַת כַּמּוּת מַתְאִימָה", "בְּחִירַת אֲרִיזָה לְשִׁימּוּשׁ חוֹזֵר", "לְאַחַר הַשְׁלָמַת שְׁלוֹשֶׁת הַצְּעָדִים, יִיפָּתַח אֶתְגַּר הַסִּיּוּם!", "לִתְחִילַּת הַתִּכְנוּן", "שְׁלוֹשֶׁת הַצְּעָדִים ✦", "צַעַד 1 מִתּוֹךְ 3", "צַעַד 2 מִתּוֹךְ 3", "צַעַד 3 מִתּוֹךְ 3", "מָה כְּבָר יֵשׁ בַּבַּיִת?", "לִפְנֵי הֲכָנַת אֲרוּחַת הָעֶשֶׂר, כְּדַאי לִבְדּוֹק מָה כְּבָר יֵשׁ בַּמְּקָרֵר, בָּאָרוֹן וּבְקַעֲרַת הַפֵּירוֹת.", "לָמָּה זֶה חָשׁוּב?", "כְּדֵי לְהִשְׁתַּמֵּשׁ בָּאוֹכֶל שֶׁכְּבָר יֵשׁ בַּבַּיִת לִפְנֵי שֶׁהוּא מִתְקַלְקֵל.", "כַּמָּה אוֹכֶל כְּדַאי לָקַחַת?", "כְּדַאי לַחְשׁוֹב כַּמָּה אוֹכֶל נַצְלִיחַ לֶאֱכוֹל בָּאֲרוּחָה וְלָקַחַת כַּמּוּת מַתְאִימָה.", "כְּדֵי שֶׁפָּחוֹת אוֹכֶל יִישָּׁאֵר וְיִיזָּרֵק לַפַּח.", "בְּמָה כְּדַאי לֶאֱרוֹז?", "כְּדַאי לִבְחוֹר קוּפְסַת אוֹכֶל וּבַקְבּוּק לְשִׁימּוּשׁ חוֹזֵר.", "כְּדֵי לְיַיצֵּר פָּחוֹת פְּסוֹלֶת וְלִשְׁמוֹר עַל הַסְּבִיבָה.", "זְמַן לְשַׂחֵק!", "אֵיךְ אֶפְשָׁר לְהָכִין אֲרוּחַת עֶשֶׂר עִם פָּחוֹת בִּזְבּוּז?", "לְאַחַר הַשְׁלָמַת שְׁלוֹשֶׁת הַצְּעָדִים בַּמִּשְׂחָק, יִיפָּתַח אֶתְגַּר הַסִּיּוּם!", "1. בְּדִיקָה", "2. תִּכְנוּן", "3. אֲרִיזָה", "יַאלְלָה, לַמִּשְׂחָק!", "עוֹד רֶגַע מַמְשִׁיכִים!", "כְּדֵי לִפְתּוֹחַ אֶת הַחֵלֶק הַבָּא, צָרִיךְ לְסַיֵּים אֶת הַמִּשְׂחָק.", "הַחֵלֶק הַבָּא נָעוּל", "הַמִּשְׂחָק הוּשְׁלַם!", "אֶפְשָׁר לְהַמְשִׁיךְ לְאֶתְגַּר הַסִּיּוּם.", "לְאֶתְגַּר הַסִּיּוּם!", "הַמְּשִׂימָה הָאַחֲרוֹנָה ✦", "אֶתְגַּר הַסִּיּוּם!", "4 שְׁאֵלוֹת קְצָרוֹת, וּנְגַלֶּה כַּמָּה קַל לְצַמְצֵם בִּזְבּוּז!", "מָה לָמַדְנוּ בַּמִּשְׂחָק?", "אַרְבַּע שְׁאֵלוֹת קְצָרוֹת!", "", "בְּאֵיזוֹ כִּיתָּה?", "לְדוּגְמָה: ד׳1", "הַתְחָלַת הָאֶתְגָּר", "אֵיזֶה פְּרִי כְּדַאי לֶאֱכוֹל קוֹדֶם?", "בַּקְּעָרָה יֵשׁ בָּנָנָה בְּשֵׁלָה וְתַפּוּחַ שֶׁיָּכוֹל לְהִישָּׁמֵר עוֹד כַּמָּה יָמִים.", "אֶת הַתַּפּוּחַ.", "אֶת הַבָּנָנָה.", "לִקְנוֹת פְּרִי חָדָשׁ.", "בְּדִיקַת תְּשׁוּבָה", "לַשְּׁאֵלָה הַבָּאָה!", "הֶרְגֵּלִים חֲכָמִים ♻️", "אֵילוּ פְּעוּלוֹת עוֹזְרוֹת לְצַמְצֵם בִּזְבּוּז?", "יֵשׁ לְסַמֵּן אֶת כָּל הַתְּשׁוּבוֹת הַנְּכוֹנוֹת.", "בְּדִיקָה שֶׁל מָה שֶׁיֵּשׁ בַּבַּיִת.", "בְּחִירַת כַּמּוּת אוֹכֶל מַתְאִימָה.", "שִׁימּוּשׁ בְּשַׂקִּית חֲדָשָׁה בְּכָל יוֹם.", "שִׁימּוּשׁ בְּקוּפְסַת אוֹכֶל רַב-פַּעֲמִית.", "הֲכָנַת יוֹתֵר אוֹכֶל מִמָּה שֶׁצָּרִיךְ.", "בְּדִיקַת תְּשׁוּבוֹת", "מָה קוֹדֵם לְמָה? 🔢", "סִדּוּר שְׁלוֹשֶׁת הַצְּעָדִים לְפִי הַסֵּדֶר בְּעֶזְרַת הַחִיצִּים.", "הִשְׁתַּמְּשׁוּ בַּחִיצִּים כְּדֵי לְסַדֵּר אֶת הַצְּעָדִים.", "אֲרִיזָה בְּקוּפְסָה רַב-פַּעֲמִית.", "בְּחִירַת כַּמּוּת מַתְאִימָה.", "בְּדִיקַת הַסֵּדֶר", "לַשְּׁאֵלָה הָאַחֲרוֹנָה!", "הַכָּרִיךְ וְהַתַּפּוּחַ כְּבָר מוּכָנִים.", "אֵיזוֹ אֲרִיזָה תַּעֲזוֹר לְצַמְצֵם פְּסוֹלֶת?", "בִּחֲרוּ אֲרִיזָה אַחַת.", "בְּחִירַת אֲרִיזָה...", "שַׂקִּית חַד-פַּעֲמִית.", "קוּפְסַת אוֹכֶל רַב-פַּעֲמִית.", "נַיְילוֹן נִצְמָד.", "סִיּוּם הָאֶתְגָּר!", "אֵיזֶה יוֹפִי! הָאֶתְגָּר הוּשְׁלַם!", "כָּל הַכָּבוֹד! הָאֶתְגָּר הוּשְׁלַם בְּהַצְלָחָה!", "אַרְבַּע הַשְּׁאֵלוֹת הוּשְׁלְמוּ בְּהַצְלָחָה! בְּמַהֲלַךְ הָאֶתְגָּר לָמַדְנוּ אֵיךְ לְתַכְנֵן אֲרוּחַת עֶשֶׂר עִם פָּחוֹת בִּזְבּוּז.", "אֲרִיזָה לְשִׁימּוּשׁ חוֹזֵר", "הָאֶתְגָּר לְמָחָר: אֶפְשָׁר לְהָכִין אֲרוּחַת עֶשֶׂר בְּעֶזְרַת שְׁלוֹשֶׁת הַצְּעָדִים שֶׁנִּלְמְדוּ!", "אֶפְשָׁר לְתַרְגֵּל שׁוּב. הַצִּיּוּן שֶׁכְּבָר נִשְׁמַר בַּנִּיסָּיוֹן הַזֶּה בְּמוּדְל לֹא יִשְׁתַּנֶּה.", "תִּרְגּוּל נוֹסָף", "חֲזָרָה לַהַתְחָלָה", "בַּדֶּרֶךְ לַאֲרוּחָה חֲכָמָה!", "חָשׁוּב לִזְכּוֹר:", "בְּדִיקַת מָה שֶׁיֵּשׁ בַּבַּיִת, תִּכְנוּן הַכַּמּוּת וּבְחִירַת אֲרִיזָה שֶׁאֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהּ שׁוּב!", "תִּכְנוּן חָכָם, פָּחוֹת בִּזְבּוּז", "יְחִידַת לְמִידָה בְּנוֹשֵׂא צִמְצוּם בִּזְבּוּז מָזוֹן וַאֲרִיזוֹת · 2026", "סִפְרִיּוֹת:", "שָׁלוֹם", "כָּל הַכָּבוֹד!", "הָאֶתְגָּר הוּשְׁלַם", "שְׁלוֹשֶׁת הַצְּעָדִים", "בְּדִיקָה בַּבַּיִת", "בְּחִירַת כַּמּוּת", "בְּחִירַת אֲרִיזָה", "לִקְרַאת הַמִּשְׂחָק", "הַמְּשִׂימָה שֶׁל רוֹנִי", "אֶתְגַּר הַסִּיּוּם", "הַמְּשִׂימָה הוּשְׁלְמָה!", "מִתּוֹךְ 3 צְעָדִים הוּשְׁלְמוּ", "שְׁאֵלָה", "מִתּוֹךְ 4", "כְּדֵי לְהַתְחִיל, יֵשׁ לְמַלֵּא אֶת הַכִּיתָּה.", "כָּל הַכָּבוֹד! כְּדַאי לֶאֱכוֹל אֶת הַבָּנָנָה לִפְנֵי שֶׁתִּתְקַלְקֵל.", "הַתַּפּוּחַ יָכוֹל לְחַכּוֹת. אֵיזֶה פְּרִי עָלוּל לְהִתְקַלְקֵל קוֹדֶם?", "כְּבָר יֵשׁ פֵּירוֹת בַּבַּיִת. אֵיזֶה מֵהֶם כְּדַאי לֶאֱכוֹל קוֹדֶם?", "יֵשׁ לִבְחוֹר פְּרִי אֶחָד.", "יֵשׁ לְסַמֵּן לְפָחוֹת תְּשׁוּבָה אַחַת.", "כְּדַאי לַחְשׁוֹב אֵילוּ פְּעוּלוֹת יוֹצְרוֹת פָּחוֹת בִּזְבּוּז.", "מְעוּלֶה! נִמְצְאוּ כָּל שְׁלוֹשֶׁת הַהֶרְגֵּלִים.", "כִּמְעַט! עֲדַיִין חֲסֵרוֹת תְּשׁוּבוֹת נְכוֹנוֹת.", "אֶפְשָׁר לְשַׁנּוֹת אֶת הַסֵּדֶר בְּעֶזְרַת הַחִיצִּים.", "מְעוּלֶה! קוֹדֶם בְּדִיקָה, אַחַר כָּךְ תִּכְנוּן וּלְבַסּוֹף אֲרִיזָה.", "כִּמְעַט! מָה כְּדַאי לַעֲשׂוֹת לִפְנֵי שֶׁבּוֹחֲרִים אֶת כַּמּוּת הָאוֹכֶל?", "בְּדִיּוּק! בְּקוּפְסַת אוֹכֶל אֶפְשָׁר לְהִשְׁתַּמֵּשׁ שׁוּב וָשׁוּב.", "שַׂקִּית חַד־פַּעֲמִית נִזְרֶקֶת לַפַּח. בַּמֶּה אֶפְשָׁר לְהִשְׁתַּמֵּשׁ שׁוּב?", "נַיְילוֹן יוֹצֵר פְּסוֹלֶת. אֵיזוֹ אֲרִיזָה אֶפְשָׁר לִשְׁמוֹר לְמָחָר?", "יֵשׁ לִבְחוֹר אֲרִיזָה אַחַת.", "אֶפְשָׁר לְהַמְשִׁיךְ לִלְמוֹד וּלְשַׂחֵק, אֲבָל הַפְּעִילוּת פְּתוּחָה מִחוּץ לְמוּדְל וְהַתְּשׁוּבוֹת לֹא יִישָּׁמְרוּ.", "מַצַּב צְפִיָּה – הַתּוֹצָאוֹת לֹא יִישָּׁמְרוּ בְּמוּדְל.", "לֹא הִצְלַחְנוּ לִשְׁמוֹר אֶת אַחַת הַתְּשׁוּבוֹת בְּמוּדְל. אֶפְשָׁר לְהַמְשִׁיךְ בָּאֶתְגָּר, אֲבָל יִיתָּכֵן שֶׁהַדִּיוּוּחַ לֹא נִשְׁמַר.", "לַנִּסָּיוֹן הַזֶּה יֵשׁ נְתוּנִים מִגִּרְסָה קוֹדֶמֶת. כְּדֵי לְקַבֵּל צִיּוּן מְדוּיָּק יֵשׁ לְהַתְחִיל נִסָּיוֹן חָדָשׁ בְּ-Moodle.", "נְגִישׁוּת", "נִיקּוּד", "הַצָּגַת נִיקּוּד", "הַקְרָאַת הַחֵלֶק הַנּוֹכְחִי", "עֲצִירַת הַקְרָאָה", "סְגִירָה", "הַקְרָאָה בְּעִבְרִית אֵינָהּ זְמִינָה בַּמַּכְשִׁיר הַזֶּה.", "רוֹנִי", "תִּיק בֵּית הַסֵּפֶר שֶׁל רוֹנִי", "רוֹנִי מְכִינָה אֲרוּחַת עֶשֶׂר לְבֵית הַסֵּפֶר.", "אֶפְשָׁר לַעֲזוֹר לָהּ לַעֲבוֹר שְׁלוֹשָׁה שְׁלַבִּים וּלְתַכְנֵן אֲרוּחָה טְעִימָה וַחֲכָמָה!", "בְּדִיקָה שֶׁל מָה שֶׁכְּבָר יֵשׁ בַּבַּיִת הוּשְׁלְמָה.", "תִּכְנוּן כַּמּוּת הָאוֹכֶל הוּשְׁלַם.", "בְּחִירַת אֲרִיזוֹת לְשִׁימּוּשׁ חוֹזֵר הוּשְׁלְמָה.", "לְהַתְחָלַת הַמִּשְׂחָק", "הַקְרָאַת הַהוֹרָאָה", "הַתְחָלָה מֵחָדָשׁ", "חֲזָרָה לַשָּׁלָב הַקּוֹדֵם", "מַעֲבָר לַשָּׁלָב הַבָּא", "מְקָרֵר", "אֲרוֹן הַמִּטְבָּח", "קַעֲרַת הַפֵּירוֹת", "כָּרִיךְ", "בָּנָנָה", "תַּפּוּחַ", "קוּפְסַת אוֹכֶל", "שַׂקִּית אוֹכֶל", "בַּקְבּוּק לְמִילּוּי חוֹזֵר", "בַּקְבּוּק חַד פַּעֲמִי", "אֶפְשָׁר לִלְחוֹץ עַל חֲפָצִים שׁוֹנִים בַּמִּטְבָּח וּלְגַלּוֹת מָה מִסְתַּתֵּר בָּהֶם!", "בְּחִירַת מַאֲכָלִים לַמַּגָּשׁ וּלְחִיצָה עַל סִיַּימְתִּי לִבְחוֹר!", "בְּחִירַת אֲרִיזָה וּבַקְבּוּק וּלְחִיצָה עַל סִיַּימְתִּי לִבְחוֹר!", "אֲנִי רוֹצָה לְהָכִין כָּרִיךְ וְלָקַחַת פְּרִי לְמָחָר לְבֵית הַסֵּפֶר לַאֲרוּחַת עֶשֶׂר. נִבְדּוֹק מָה כְּבָר יֵשׁ בַּבַּיִת!", "בְּהַפְסָקַת עֶשֶׂר אֲנִי בְּדֶרֶךְ כְּלָל אוֹכֶלֶת כָּרִיךְ אֶחָד וּבָנָנָה אַחַת. אֶפְשָׁר לַעֲזוֹר לִי לִבְחוֹר בְּדִיּוּק אֶת הַכַּמּוּת הַמַּתְאִימָה?", "הָאוֹכֶל מוּכָן! עַכְשָׁיו צָרִיךְ לִבְחוֹר בְּמָה לֶאֱרוֹז אוֹתוֹ. אֵיזוֹ בְּחִירָה תַּעֲזוֹר לְצַמְצֵם בִּזְבּוּז?", "בְּדִיּוּק", "טֶרֶם נִבְחֲרָה", "טֶרֶם נִבְחַר", "נִבְחֲרָה", "נִבְחַר", "גִּילִּינוּ", "מִתּוֹךְ 4 מַאֲכָלִים", "גְּבִינָה", "פְּרִי", "אֲרִיזָה לָאוֹכֶל", "בַּקְבּוּק לַמַּיִם", "שָׁלָב", "לִשְׁלַב הָאֲרִיזָה", "חֲזָרָה לְמָסַךְ הַפְּתִיחָה", "חֲזָרָה לַשָּׁלָב", "כָּל הַצְּעָדִים הוּשְׁלְמוּ!", "יוֹפִי! מָצָאנוּ לֶחֶם לַהֲכָנַת הַכָּרִיךְ! גִּילִּינוּ אֶת כָּל הַמַּאֲכָלִים.", "יוֹפִי! מָצָאנוּ לֶחֶם לַהֲכָנַת הַכָּרִיךְ! נִשְׁאֲרוּ עוֹד", "מַאֲכָלִים לְגַלּוֹת.", "הַבָּנָנָה הַבְּשֵׁלָה נִבְחֲרָה.", "הַגְּבִינָה שֶׁכְּדַאי לְהִשְׁתַּמֵּשׁ בָּהּ קוֹדֶם נִבְחֲרָה.", "כְּדַאי לִבְדּוֹק עַד כַּמָּה כָּל פְּרִי בָּשֵׁל.", "בְּאֵיזוֹ גְּבִינָה כְּדַאי לְהִשְׁתַּמֵּשׁ קוֹדֶם?", "שְׁתֵּיהֶן עֲדַיִין טוֹבוֹת לַאֲכִילָה. כְּדַאי לִבְדּוֹק אֶת תַּאֲרִיכֵי הַתְּפוּגָה!", "תַּפּוּחַ טָרִי שֶׁיָּכוֹל לְחַכּוֹת עוֹד קְצָת.", "בְּתוֹקֶף עַד מָחָר", "בְּתוֹקֶף לְעוֹד 5 יָמִים", "בָּנָנָה בְּשֵׁלָה מְאוֹד, עֲדַיִין טוֹבָה לַאֲכִילָה.", "מְעוּלֶה! כְּדַאי לְהִשְׁתַּמֵּשׁ קוֹדֶם בַּגְּבִינָה שֶׁהַתּוֹקֶף שֶׁלָּהּ קָרוֹב, כְּדֵי שֶׁלֹּא תִּתְקַלְקֵל.", "גַּם הַגְּבִינָה הַזֹּאת טוֹבָה לַאֲכִילָה, אֲבָל כְּדַאי לִבְחוֹר בַּגְּבִינָה שֶׁתַּאֲרִיךְ הַתְּפוּגָה שֶׁלָּהּ קָרוֹב יוֹתֵר. אֶפְשָׁר לְנַסּוֹת שׁוּב!", "כָּל הַכָּבוֹד! הַבָּנָנָה כְּבָר בְּשֵׁלָה מְאוֹד. כְּדַאי לֶאֱכוֹל אוֹתָהּ לִפְנֵי שֶׁתִּתְקַלְקֵל!", "גַּם הַתַּפּוּחַ מַתְאִים לַאֲכִילָה! אֲבָל הַבָּנָנָה בְּשֵׁלָה יוֹתֵר וּכְדַאי לְהִשְׁתַּמֵּשׁ בָּהּ קוֹדֶם.", "חֲזָרָה לַמִּטְבָּח", "יֵשׁ! עַכְשָׁיו בָּרוּר מָה כְּבָר יֵשׁ בַּבַּיִת וְאֵילוּ מַאֲכָלִים כְּדַאי לֶאֱכוֹל בְּקָרוֹב!", "קוֹדֶם בְּדִיקָה שֶׁל מָה שֶׁיֵּשׁ בַּבַּיִת, אַחַר כָּךְ תִּכְנוּן הָאֲרוּחָה!", "לַשָּׁלָב הַבָּא", "עַל הַשּׁוּלְחָן", "בַּמַּגָּשׁ", "סִיַּימְתִּי לִבְחוֹר!", "אֶפְשָׁר לְהַחֲזִיר מַאֲכָל לַשּׁוּלְחָן בִּלְחִיצָה עָלָיו בַּמַּגָּשׁ.", "רוֹנִי צְרִיכָה כָּרִיךְ אֶחָד וּבָנָנָה אַחַת!", "מְעוּלֶה! הַכַּמּוּת שֶׁנִּבְחֲרָה מַתְאִימָה בְּדִיּוּק לְמָה שֶׁרוֹנִי מְתַכְנֶנֶת לֶאֱכוֹל. תִּכְנוּן מֵרֹאשׁ עוֹזֵר לִמְנוֹעַ בִּזְבּוּז מָזוֹן.", "אֶפְשָׁר לְנַסּוֹת שׁוּב. כְּדַאי לִבְדּוֹק מָה יֵשׁ בַּמַּגָּשׁ: רוֹנִי צְרִיכָה בְּדִיּוּק כָּרִיךְ אֶחָד וּבָנָנָה אַחַת, בְּלִי תּוֹסָפוֹת.", "יֵשׁ! נִבְחֲרוּ אֲרִיזוֹת שֶׁאֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהֶן שׁוּב!", "אֶת הַקּוּפְסָה אֶפְשָׁר לִשְׁטוֹף וְאֶת הַבַּקְבּוּק לְמַלֵּא מֵחָדָשׁ. כָּךְ אֶפְשָׁר לְצַמְצֵם פְּסוֹלֶת!", "לְמָסַךְ הַסִּיּוּם", "מָה קָרָה לָאֲרִיזוֹת שֶׁנִּבְחֲרוּ?", "אֲרִיזָה חַד־פַּעֲמִית בְּדֶרֶךְ כְּלָל נִזְרֶקֶת אַחֲרֵי הַשִּׁימּוּשׁ. אֶפְשָׁר לִבְחוֹר אֲרִיזָה שֶׁאֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהּ שׁוּב!", "שִׁיפּוּר הַבְּחִירָה", "אֶפְשָׁר לְשַׁנּוֹת אֶת הַבְּחִירָה וּלְהִשְׁתַּמֵּשׁ בַּאֲרִיזָה גַּם מָחָר.", "כָּל הַכָּבוֹד! הַמְּשִׂימָה הוּשְׁלְמָה!", "הַמְּשִׂימָה הוּשְׁלְמָה! רוֹנִי קִבְּלָה עֶזְרָה בְּתִכְנוּן אֲרוּחַת עֶשֶׂר טְעִימָה וַחֲכָמָה, עִם פָּחוֹת בִּזְבּוּז!", "מִשְׂחָק חָדָשׁ", "הַתְחָלָה מֵחָדָשׁ?", "כָּל הַהִתְקַדְּמוּת בַּמִּשְׂחָק תִּתְאַפֵּס.", "הֶמְשֵׁךְ בַּמִּשְׂחָק", "כֵּן, הַתְחָלָה מֵחָדָשׁ", "אֶפְשָׁרוּת הַהַקְרָאָה בְּעִבְרִית אֵינָהּ זְמִינָה בַּמַּכְשִׁיר הַזֶּה", "חֲזָרָה לַמִּשְׂחָק", "הַמְּשִׂימָה הוּשְׁלְמָה! רוֹנִי קִיבְּלָה עֶזְרָה בְּתִכְנוּן אֲרוּחַת עֶשֶׂר טְעִימָה וַחֲכָמָה, עִם פָּחוֹת בִּזְבּוּז!", "הַסְתָּרַת נִיקּוּד", "הַקְרָאָה פְּעִילָה", "אֵין טֶקְסְט זָמִין לַהַקְרָאָה.", "הַקְרָאָה הוּפְסְקָה.", "הַקְרָאָה הִסְתַּיְּמָה.", "הַקְרָאָה לֹא הִתְאַפְשְׁרָה.", "הַחְזָרַת", "הוֹסָפַת", "הָאֲרִיזוֹת שֶׁבָּחַרְנוּ", "הַשְׁלָמַת צַעֲדֵי הַמִּשְׂחָק", "חֲזָרָה", "הֶתְקַדְּמוּת בַּלּוֹמְדָה", "שְׁלוֹשֶׁת שְׁלָבֵי הַמִּשְׂחָק", "עִבְרִית", "בְּרוּכִים הַבָּאִים", "שֶׁנַּעֲשֶׂה שִׁינּוּי?", "אָז אֵיךְ אוֹרְזִים חָכָם?", "3 צְעָדִים פְּשׁוּטִים שֶׁנַּעֲשֶׂה יַחַד!", "בּוֹדְקִים בַּבַּיִת", "בּוֹחֲרִים כַּמּוּת", "אוֹרְזִים חָכָם", "מַתְחִילִים!", "עַכְשָׁיו תּוֹרְכֶם לְשַׂחֵק!", "בֵּינְתַיִים אֶפְשָׁר לְהַמְשִׁיךְ לַטּוֹפֶס.", "לַטּוֹפֶס!", "סִידּוּר שְׁלוֹשֶׁת הַצְּעָדִים לְפִי הַסֵּדֶר בְּעֶזְרַת הַחִיצִים.", "סִרְטוֹן הֶסְבֵּר עַל שְׁלוֹשֶׁת הַצְּעָדִים לַהֲכָנַת אֲרוּחַת עֶשֶׂר", "לִיאַן בּוֹדֶקֶת אֵילּוּ מַאֲכָלִים יֵשׁ בַּבַּיִת", "דָּנִיאֵל מְתַכְנֵן כַּמָּה אוֹכֶל לָקַחַת לָאֲרוּחָה", "רוֹנִי אוֹרֶזֶת אֶת הָאוֹכֶל בְּקוּפְסָה רַב־פַּעֲמִית", "הַעֲבָרַת הָאֲרִיזָה לְמַעְלָה", "הַעֲבָרַת הָאֲרִיזָה לְמַטָּה", "הַעֲבָרַת בְּדִיקַת הַבַּיִת לְמַעְלָה", "הַעֲבָרַת בְּדִיקַת הַבַּיִת לְמַטָּה", "הַעֲבָרַת בְּחִירַת הַכַּמּוּת לְמַעְלָה", "הַעֲבָרַת בְּחִירַת הַכַּמּוּת לְמַטָּה", "אַרְבַּעַת הַיְלָדִים מְכִינִים אֲרוּחַת עֶשֶׂר בְּקוּפְסָה רַב-פַּעֲמִית", "כְּלֵי נְגִישׁוּת", "מַצַּב צְפִיָּה – הַתּוֹצָאוֹת לֹא יִשָּׁמְרוּ בְּמוּדְל.", "לַנִּיסָּיוֹן הַזֶּה יֵשׁ נְתוּנִים מִגִּרְסָה קוֹדֶמֶת. כְּדֵי לְקַבֵּל צִיּוּן מְדוּיָּק יֵשׁ לְהַתְחִיל נִיסָּיוֹן חָדָשׁ בְּ-Moodle.", "קוֹל לַהַקְרָאָה", "בְּחִירַת קוֹל לַהַקְרָאָה", "קוֹל עִבְרִי אוֹטוֹמָטִי", "קוֹל עִבְרִי", "עֲצִירַת תְּנוּעָה בָּאֲתָר", "הַחֲזָרַת תְּנוּעָה בָּאֲתָר", "אֵיךְ מְכִינִים אֲרוּחַת עֶשֶׂר טְעִימָה", "וּמְבַזְבְּזִים פָּחוֹת?", "בּוֹאוּ נַכִּיר שְׁלוֹשָׁה צְעָדִים פְּשׁוּטִים!", "צַעַד רִאשׁוֹן - בּוֹדְקִים מָה יֵשׁ בַּבַּיִת.", "כְּמוֹ נַחְמָן, נִבְדּוֹק אֵילּוּ מַאֲכָלִים", "כְּבָר יֵשׁ בַּמְּקָרֵר.", "רוֹנִי מָצְאָה לֶחֶם בָּאָרוֹן.", "אֵין צוֹרֶךְ לִקְנוֹת לֶחֶם חָדָשׁ!", "דָּנִיאֵל בּוֹחֵר תַּפּוּחַ שֶׁכְּבָר יֵשׁ בַּבַּיִת.", "כְּדַאי לְהִשְׁתַּמֵּשׁ בְּפֵירוֹת", "לִפְנֵי שֶׁהֵם מִתְקַלְקְלִים.", "צַעַד שֵׁנִי - בּוֹחֲרִים כַּמּוּת מַתְאִימָה.", "כְּמוֹ לִיאַן, נִיקַּח רַק אֶת מָה שֶׁנֹּאכַל.", "צַעַד שְׁלִישִׁי - בּוֹחֲרִים אֲרִיזָה רַב-פַּעֲמִית.", "נַחְמָן בּוֹחֵר תִּיק אוֹכֶל", "בִּמְקוֹם שַׂקִּית שֶׁנִּזְרֶקֶת לַפַּח.", "רוֹנִי אוֹרֶזֶת בְּקוּפְסָה רַב-פַּעֲמִית,", "שֶׁאֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהּ שׁוּב וָשׁוּב", "וְכָךְ לְצַמְצֵם פְּסוֹלֶת.", "אָז זִכְרוּ! בּוֹדְקִים מָה יֵשׁ,", "בּוֹחֲרִים כַּמּוּת מַתְאִימָה", "וְאוֹרְזִים בַּאֲרִיזָה רַב-פַּעֲמִית."];
    var enabled = false;
    var phraseMap = Object.create(null), wordMap = Object.create(null), ambiguous = Object.create(null);
    var originals = new WeakMap();
    var attributeOriginals = new WeakMap();
    var observers = [];
    var marks = /[\u0591-\u05BD\u05BF-\u05C7]/g;
    var hebrewWord = /[\u05D0-\u05EA][\u05D0-\u05EA\u0591-\u05BD\u05BF-\u05C7]*/g;
    function plain(t) { return t.replace(marks, ""); }
    function words(t) { return t.match(hebrewWord) || []; }
    function key(t) { return (plain(t).match(/[א-ת]+|[0-9]+/g) || []).join(" "); }
    for (var i=0; i<pointedSentences.length; i++) {
        var sentence=pointedSentences[i];
        var ws=words(sentence);
        phraseMap[key(sentence)]=ws;
        for (var j=0; j<ws.length; j++) {
            var w=plain(ws[j]);
            if (wordMap[w] && wordMap[w]!==ws[j]) ambiguous[w]=true;
            else wordMap[w]=ws[j];
        }
    }
    function vocalize(t) {
        var phrase=phraseMap[key(t)], index=0;
        // Preserve names supplied by Moodle, since their pronunciation cannot be inferred reliably.
        if (/^\s*(שלום|כל הכבוד),\s*[^!]+!/.test(t)) {
            return t.replace(/^\s*שלום/,"שָׁלוֹם").replace(/^\s*כל הכבוד/,"כָּל הַכָּבוֹד");
        }
        return t.replace(hebrewWord,function(w) {
            var base=plain(w);
            if (w!==base) { index++; return w; }
            if (phrase && phrase[index] && plain(phrase[index])===base) return phrase[index++];
            index++;
            return wordMap[base] ? wordMap[base] : w;
        });
    }
    function updateNode(node) {
        if (!node.parentElement || node.parentElement.closest('script,style,textarea,[contenteditable="true"]')) return;
        if (!/[א-ת]/.test(node.nodeValue)) return;
        var prior=originals.get(node);
        if (!prior || (node.nodeValue!==prior.shown && node.nodeValue!==prior.text)) prior={text:node.nodeValue,shown:node.nodeValue};
        var next=enabled?vocalize(prior.text):prior.text;
        prior.shown=next; originals.set(node,prior);
        if (node.nodeValue!==next) node.nodeValue=next;
    }
    function updateAttributes(element) {
        var names=['placeholder','aria-label','title','alt'];
        var previous=attributeOriginals.get(element)||{};
        for(var j=0;j<names.length;j++) {
            var name=names[j], value=element.getAttribute(name);
            if(!value || !/[א-ת]/.test(value)) continue;
            var old=previous[name];
            if(!old || (value!==old.shown && value!==old.text)) old={text:value,shown:value};
            var next=enabled?vocalize(old.text):old.text;
            old.shown=next; previous[name]=old;
            if(value!==next) element.setAttribute(name,next);
        }
        attributeOriginals.set(element,previous);
    }
    function updateTree(root) {
        if (!root) return;
        if(root.nodeType===3){updateNode(root);return;}
        if(root.nodeType!==1 && root.nodeType!==9) return;
        if(root.nodeType===1 && root.matches('script,style,textarea')) return;
        var owner=root.ownerDocument||root;
        var walker=owner.createTreeWalker(root,4);
        var node; while((node=walker.nextNode())) updateNode(node);
        if(root.nodeType===1) updateAttributes(root);
        var all=root.querySelectorAll('[placeholder],[aria-label],[title],[alt]');
        for(var j=0;j<all.length;j++) updateAttributes(all[j]);
    }
    function watch(doc) {
        if (!doc || !doc.body) return;
        for(var j=0;j<observers.length;j++) if(observers[j].doc===doc) return;
        var observer=new MutationObserver(function(changes) {
            if(!enabled) return;
            for(var k=0;k<changes.length;k++) {
                var change=changes[k];
                if(change.type==='characterData') updateNode(change.target);
                else if(change.type==='attributes') updateAttributes(change.target);
                else for(var m=0;m<change.addedNodes.length;m++) updateTree(change.addedNodes[m]);
            }
        });
        observer.observe(doc.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title','alt']});
        observers.push({doc:doc,observer:observer});
        if(enabled) updateTree(doc.body);
    }
    watch(document);
    var captionElement=document.querySelector('#smart-bite-video track');
    var originalCues=new WeakMap();
    function updateCaptions(){
        if(!captionElement || !captionElement.track.cues)return;
        var cues=captionElement.track.cues;
        for(var c=0;c<cues.length;c++){
            if(!originalCues.has(cues[c]))originalCues.set(cues[c],cues[c].text);
            var original=originalCues.get(cues[c]);
            cues[c].text=enabled?original.split('\n').map(vocalize).join('\n'):original;
        }
    }
    if(captionElement)captionElement.addEventListener('load',updateCaptions);
    var motion=document.getElementById('a11y-motion');
    motion.addEventListener('click',function(){
        var paused=document.body.classList.toggle('motion-paused');
        motion.setAttribute('aria-pressed',String(paused));
        motion.textContent=paused?'החזרת תנועה באתר':'עצירת תנועה באתר';
        var video=document.getElementById('hero-background-video');
        if(paused){video.pause();}
        else if(heroSupportsAlpha&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){playHeroBackground();}
    });
    var toggle=document.getElementById('a11y-toggle'), panel=document.getElementById('a11y-panel');
    var soundToggle = document.getElementById('a11y-quiz-sound');
    soundToggle.addEventListener('click', function () {
        quizSoundEnabled = !quizSoundEnabled;
        if (!quizSoundEnabled) quizAudio.pause();
        soundToggle.setAttribute('aria-pressed', String(!quizSoundEnabled));
        soundToggle.textContent = quizSoundEnabled ? 'השתקת צלילי הטופס' : 'הפעלת צלילי הטופס';
    });
    var nikud=document.getElementById('a11y-nikud'), read=document.getElementById('a11y-read'), stop=document.getElementById('a11y-stop'), status=document.getElementById('a11y-status');
    toggle.addEventListener('click',function(){panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden) nikud.focus();});
    document.getElementById('a11y-tools').addEventListener('keydown',function(e){if(e.key==='Escape'){panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus();}});
    nikud.addEventListener('click',function(){
        enabled=!enabled;
        nikud.setAttribute('aria-pressed',String(enabled));
        nikud.textContent=enabled?'הסתרת ניקוד':'הצגת ניקוד';
        for(var j=0;j<observers.length;j++) updateTree(observers[j].doc.body);
        updateCaptions();
    });
    var engine=window.speechSynthesis, speaking=false, activeScope=null, readToken=0;
    function hebrewVoices(){var all=engine?engine.getVoices():[], result=[];for(var i=0;i<all.length;i++)if(/^(he|iw)(-|$)/i.test(all[i].lang))result.push(all[i]);return result;}
    function setStatus(t){status.textContent=t;}
    function finish(message){speaking=false;activeScope=null;stop.disabled=true;read.disabled=false;setStatus(message);}
    function stopSpeech(message){readToken++;if(engine)engine.cancel();finish(message||'הקראה הופסקה.');}
    function isVisible(node){if(!node || node.closest('[hidden],[aria-hidden="true"]'))return false;return node.getClientRects().length>0 && node.ownerDocument.defaultView.getComputedStyle(node).visibility!=='hidden';}
    function scope(){
        var gate=document.getElementById('game-unlock-notice');
        var rect=gate.getBoundingClientRect();
        if(rect.top<window.innerHeight*.6 && rect.bottom>window.innerHeight*.25) return gate;
        var ids=['start','steps','step-home','step-two','step-three','game-invite','game','quiz'];
        var best=document.getElementById('start'); var marker=window.innerHeight*.35;
        for(var j=0;j<ids.length;j++){var part=document.getElementById(ids[j]);if(isVisible(part)&&part.getBoundingClientRect().top<=marker)best=part;}
        if(best.id==='start')return best.querySelector('.hero-content');
        if(best.id==='quiz') {var cards=best.querySelectorAll('.quiz-main .quiz-card,.quiz-success');for(var k=0;k<cards.length;k++)if(isVisible(cards[k]))return cards[k];}
        return best;
    }
    function readText(part){
        var items=part.querySelectorAll('h1,h2,h3,h4,p,legend,label,li,summary,button,a,option,#instruction,#speech,#stageTitle,.overview-step h3,.game-invite-checks span,.gate-locked-label,.game-gate strong');
        var result=[];
        for(var j=0;j<items.length;j++){
            var item=items[j];
            if(item.tagName==='OPTION'){if(!isVisible(item.parentElement))continue;}
            else if(!isVisible(item))continue;
            if(item.parentElement.closest('h1,h2,h3,h4,p,legend,label,li,summary,button,a,#speech'))continue;
            if(item.closest('#a11y-tools')||item.closest('nav')||item.closest('[aria-hidden="true"]'))continue;
            var t=item.innerText||item.textContent;
            t=t.replace(/\s+/g,' ').trim();
            if(/[א-ת]/.test(t)&&result.indexOf(t)===-1)result.push(t);
        }
        return result.join('. ');
    }
    read.addEventListener('click',function(){
        if(!engine||!window.SpeechSynthesisUtterance){setStatus('הקראה בעברית אינה זמינה במכשיר הזה.');return;}
        var voices=hebrewVoices(),voice=voices[0]||null;
        for(var j=0;j<voices.length;j++){if(/natural|neural|premium|enhanced/i.test(voices[j].name)){voice=voices[j];break;}}
        if(!voice){setStatus('הקראה בעברית אינה זמינה במכשיר הזה.');return;}
        var part=scope(), t=readText(part);
        if(!t){setStatus('אין טקסט זמין להקראה.');return;}
        var lesson=document.getElementById('smart-bite-video');if(lesson&&!lesson.paused)lesson.pause();
        engine.cancel(); var token=++readToken;
        activeScope=part; speaking=true; read.disabled=true; stop.disabled=false;setStatus('הקראה פעילה');
        // Read short groups consecutively so long sections do not hit browser utterance limits.
        var chunks=t.match(/[^.!?]+[.!?]*/g)||[t], index=0;
        function next(){
            if(token!==readToken)return;
            if(index>=chunks.length){finish('הקראה הסתיימה.');return;}
            var utterance=new SpeechSynthesisUtterance(chunks[index++]);utterance.lang='he-IL';utterance.voice=voice;utterance.rate=.92;
            utterance.onend=next;utterance.onerror=function(){if(token===readToken)finish('הקראה לא התאפשרה.');};engine.speak(utterance);
        }
        next();
    });
    stop.addEventListener('click',function(){stopSpeech();});
    window.addEventListener('scroll',function(){if(speaking&&scope()!==activeScope)stopSpeech();},{passive:true});
    document.getElementById('smart-bite-video').addEventListener('play',function(){if(speaking)stopSpeech();});
    document.addEventListener('click',function(e){if(speaking&&e.target.closest('#quiz button:not(#a11y-read):not(#a11y-stop),a[href^="#"]'))stopSpeech();});
    window.addEventListener('pagehide',function(){if(engine)engine.cancel();});
})();
