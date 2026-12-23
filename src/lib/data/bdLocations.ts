import type { CartValidatePayload } from "@/lib/types/cartTypes";

export type DeliveryZone = CartValidatePayload["delivery_zone"];

export type BdDistrict = {
  name: string;
  division: string;
  thanas: readonly string[];
};

/**
 * Static checkout suggestions for Bangladesh districts and thanas/upazilas.
 * The backend accepts free-form district and thana text; this list only drives
 * the searchable dropdowns and the district-to-delivery-zone mapping.
 */
export const BD_DISTRICTS: readonly BdDistrict[] = [
  { name: "Barguna", division: "Barishal", thanas: ["Amtali", "Bamna", "Barguna Sadar", "Betagi", "Patharghata", "Taltali"] },
  { name: "Barishal", division: "Barishal", thanas: ["Agailjhara", "Babuganj", "Bakerganj", "Banaripara", "Barishal Sadar", "Gaurnadi", "Hizla", "Mehendiganj", "Muladi", "Wazirpur"] },
  { name: "Bhola", division: "Barishal", thanas: ["Bhola Sadar", "Burhanuddin", "Char Fasson", "Daulatkhan", "Lalmohan", "Manpura", "Tazumuddin"] },
  { name: "Jhalokati", division: "Barishal", thanas: ["Jhalokati Sadar", "Kathalia", "Nalchity", "Rajapur"] },
  { name: "Patuakhali", division: "Barishal", thanas: ["Bauphal", "Dashmina", "Dumki", "Galachipa", "Kalapara", "Mirzaganj", "Patuakhali Sadar", "Rangabali"] },
  { name: "Pirojpur", division: "Barishal", thanas: ["Bhandaria", "Kawkhali", "Mathbaria", "Nazirpur", "Nesarabad", "Pirojpur Sadar", "Zianagar"] },

  { name: "Bandarban", division: "Chattogram", thanas: ["Alikadam", "Bandarban Sadar", "Lama", "Naikhongchhari", "Rowangchhari", "Ruma", "Thanchi"] },
  { name: "Brahmanbaria", division: "Chattogram", thanas: ["Akhaura", "Ashuganj", "Bancharampur", "Bijoynagar", "Brahmanbaria Sadar", "Kasba", "Nabinagar", "Nasirnagar", "Sarail"] },
  { name: "Chandpur", division: "Chattogram", thanas: ["Chandpur Sadar", "Faridganj", "Haimchar", "Haziganj", "Kachua", "Matlab Dakshin", "Matlab Uttar", "Shahrasti"] },
  { name: "Chattogram", division: "Chattogram", thanas: ["Anwara", "Banshkhali", "Bayezid Bostami", "Chandanaish", "Chandgaon", "Double Mooring", "Fatikchhari", "Halishahar", "Hathazari", "Khulshi", "Kotwali", "Lohagara", "Mirsharai", "Pahartali", "Panchlaish", "Patenga", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda"] },
  { name: "Cox's Bazar", division: "Chattogram", thanas: ["Chakaria", "Cox's Bazar Sadar", "Kutubdia", "Maheshkhali", "Pekua", "Ramu", "Teknaf", "Ukhia"] },
  { name: "Cumilla", division: "Chattogram", thanas: ["Adarsha Sadar", "Barura", "Brahmanpara", "Burichang", "Chandina", "Chauddagram", "Cumilla Sadar Dakshin", "Daudkandi", "Debidwar", "Homna", "Laksam", "Lalmai", "Meghna", "Monohargonj", "Muradnagar", "Nangalkot", "Titas"] },
  { name: "Feni", division: "Chattogram", thanas: ["Chhagalnaiya", "Daganbhuiyan", "Feni Sadar", "Fulgazi", "Parshuram", "Sonagazi"] },
  { name: "Khagrachhari", division: "Chattogram", thanas: ["Dighinala", "Guimara", "Khagrachhari Sadar", "Lakshmichhari", "Mahalchhari", "Manikchhari", "Matiranga", "Panchhari", "Ramgarh"] },
  { name: "Lakshmipur", division: "Chattogram", thanas: ["Kamalnagar", "Lakshmipur Sadar", "Raipur", "Ramganj", "Ramgati"] },
  { name: "Noakhali", division: "Chattogram", thanas: ["Begumganj", "Chatkhil", "Companiganj", "Hatiya", "Kabirhat", "Noakhali Sadar", "Senbagh", "Sonaimuri", "Subarnachar"] },
  { name: "Rangamati", division: "Chattogram", thanas: ["Baghaichhari", "Barkal", "Belaichhari", "Juraichhari", "Kaptai", "Kawkhali", "Langadu", "Naniarchar", "Rajasthali", "Rangamati Sadar"] },

  { name: "Dhaka", division: "Dhaka", thanas: ["Adabor", "Badda", "Banani", "Bangshal", "Cantonment", "Chackbazar", "Dakshinkhan", "Dhanmondi", "Demra", "Gulshan", "Hatirjheel", "Jatrabari", "Kafrul", "Kalabagan", "Khilgaon", "Khilkhet", "Kotwali", "Lalbagh", "Mirpur", "Mohammadpur", "Motijheel", "New Market", "Paltan", "Ramna", "Rampura", "Sabujbagh", "Shahbagh", "Shah Ali", "Shyampur", "Sutrapur", "Tejgaon", "Tejgaon Industrial Area", "Turag", "Uttara", "Uttarkhan", "Vatara", "Wari"] },
  { name: "Faridpur", division: "Dhaka", thanas: ["Alfadanga", "Bhanga", "Boalmari", "Charbhadrasan", "Faridpur Sadar", "Madhukhali", "Nagarkanda", "Sadarpur", "Saltha"] },
  { name: "Gazipur", division: "Dhaka", thanas: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur", "Tongi"] },
  { name: "Gopalganj", division: "Dhaka", thanas: ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"] },
  { name: "Kishoreganj", division: "Dhaka", thanas: ["Austagram", "Bajitpur", "Bhairab", "Hossainpur", "Itna", "Karimganj", "Katiadi", "Kishoreganj Sadar", "Kuliarchar", "Mithamain", "Nikli", "Pakundia", "Tarail"] },
  { name: "Madaripur", division: "Dhaka", thanas: ["Dasar", "Kalkini", "Madaripur Sadar", "Rajoir", "Shibchar"] },
  { name: "Manikganj", division: "Dhaka", thanas: ["Daulatpur", "Ghior", "Harirampur", "Manikganj Sadar", "Saturia", "Shibalaya", "Singair"] },
  { name: "Munshiganj", division: "Dhaka", thanas: ["Gazaria", "Lohajang", "Munshiganj Sadar", "Sirajdikhan", "Sreenagar", "Tongibari"] },
  { name: "Narayanganj", division: "Dhaka", thanas: ["Araihazar", "Bandar", "Narayanganj Sadar", "Rupganj", "Sonargaon"] },
  { name: "Narsingdi", division: "Dhaka", thanas: ["Belabo", "Monohardi", "Narsingdi Sadar", "Palash", "Raipura", "Shibpur"] },
  { name: "Rajbari", division: "Dhaka", thanas: ["Baliakandi", "Goalandaghat", "Kalukhali", "Pangsha", "Rajbari Sadar"] },
  { name: "Shariatpur", division: "Dhaka", thanas: ["Bhedarganj", "Damudya", "Gosairhat", "Naria", "Shariatpur Sadar", "Zanjira"] },
  { name: "Tangail", division: "Dhaka", thanas: ["Basail", "Bhuapur", "Delduar", "Dhanbari", "Ghatail", "Gopalpur", "Kalihati", "Madhupur", "Mirzapur", "Nagarpur", "Sakhipur", "Tangail Sadar"] },

  { name: "Bagerhat", division: "Khulna", thanas: ["Bagerhat Sadar", "Chitalmari", "Fakirhat", "Kachua", "Mollahat", "Mongla", "Morrelganj", "Rampal", "Sarankhola"] },
  { name: "Chuadanga", division: "Khulna", thanas: ["Alamdanga", "Chuadanga Sadar", "Damurhuda", "Jibannagar"] },
  { name: "Jashore", division: "Khulna", thanas: ["Abhaynagar", "Bagherpara", "Chaugachha", "Jashore Sadar", "Jhikargachha", "Keshabpur", "Manirampur", "Sharsha"] },
  { name: "Jhenaidah", division: "Khulna", thanas: ["Harinakunda", "Jhenaidah Sadar", "Kaliganj", "Kotchandpur", "Maheshpur", "Shailkupa"] },
  { name: "Khulna", division: "Khulna", thanas: ["Batiaghata", "Dacope", "Daulatpur", "Dighalia", "Dumuria", "Khalishpur", "Khan Jahan Ali", "Khulna Sadar", "Koyra", "Paikgachha", "Phultala", "Rupsa", "Sonadanga", "Terokhada"] },
  { name: "Kushtia", division: "Khulna", thanas: ["Bheramara", "Daulatpur", "Khoksa", "Kumarkhali", "Kushtia Sadar", "Mirpur"] },
  { name: "Magura", division: "Khulna", thanas: ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"] },
  { name: "Meherpur", division: "Khulna", thanas: ["Gangni", "Meherpur Sadar", "Mujibnagar"] },
  { name: "Narail", division: "Khulna", thanas: ["Kalia", "Lohagara", "Narail Sadar"] },
  { name: "Satkhira", division: "Khulna", thanas: ["Assasuni", "Debhata", "Kalaroa", "Kaliganj", "Satkhira Sadar", "Shyamnagar", "Tala"] },

  { name: "Jamalpur", division: "Mymensingh", thanas: ["Baksiganj", "Dewanganj", "Islampur", "Jamalpur Sadar", "Madarganj", "Melandaha", "Sarishabari"] },
  { name: "Mymensingh", division: "Mymensingh", thanas: ["Bhaluka", "Dhobaura", "Fulbaria", "Gaffargaon", "Gauripur", "Haluaghat", "Ishwarganj", "Mymensingh Sadar", "Muktagachha", "Nandail", "Phulpur", "Tarakanda", "Trishal"] },
  { name: "Netrokona", division: "Mymensingh", thanas: ["Atpara", "Barhatta", "Durgapur", "Kalmakanda", "Kendua", "Khaliajuri", "Madan", "Mohanganj", "Netrokona Sadar", "Purbadhala"] },
  { name: "Sherpur", division: "Mymensingh", thanas: ["Jhenaigati", "Nakla", "Nalitabari", "Sherpur Sadar", "Sreebardi"] },

  { name: "Bogura", division: "Rajshahi", thanas: ["Adamdighi", "Bogura Sadar", "Dhunat", "Dhupchanchia", "Gabtali", "Kahaloo", "Nandigram", "Sariakandi", "Shajahanpur", "Sherpur", "Shibganj", "Sonatola"] },
  { name: "Chapainawabganj", division: "Rajshahi", thanas: ["Bholahat", "Chapainawabganj Sadar", "Gomastapur", "Nachole", "Shibganj"] },
  { name: "Joypurhat", division: "Rajshahi", thanas: ["Akkelpur", "Joypurhat Sadar", "Kalai", "Khetlal", "Panchbibi"] },
  { name: "Naogaon", division: "Rajshahi", thanas: ["Atrai", "Badalgachhi", "Dhamoirhat", "Manda", "Mohadevpur", "Naogaon Sadar", "Niamatpur", "Patnitala", "Porsha", "Raninagar", "Sapahar"] },
  { name: "Natore", division: "Rajshahi", thanas: ["Bagatipara", "Baraigram", "Gurudaspur", "Lalpur", "Natore Sadar", "Singra"] },
  { name: "Pabna", division: "Rajshahi", thanas: ["Atgharia", "Bera", "Bhangura", "Chatmohar", "Faridpur", "Ishwardi", "Pabna Sadar", "Santhia", "Sujanagar"] },
  { name: "Rajshahi", division: "Rajshahi", thanas: ["Boalia", "Bagha", "Bagmara", "Charghat", "Durgapur", "Godagari", "Mohanpur", "Motihar", "Paba", "Puthia", "Rajpara", "Shah Makhdum"] },
  { name: "Sirajganj", division: "Rajshahi", thanas: ["Belkuchi", "Chauhali", "Kamarkhanda", "Kazipur", "Raiganj", "Shahjadpur", "Sirajganj Sadar", "Tarash", "Ullahpara"] },

  { name: "Dinajpur", division: "Rangpur", thanas: ["Birampur", "Birganj", "Biral", "Bochaganj", "Chirirbandar", "Dinajpur Sadar", "Fulbari", "Ghoraghat", "Hakimpur", "Kaharole", "Khansama", "Nawabganj", "Parbatipur"] },
  { name: "Gaibandha", division: "Rangpur", thanas: ["Fulchhari", "Gaibandha Sadar", "Gobindaganj", "Palashbari", "Sadullapur", "Saghatta", "Sundarganj"] },
  { name: "Kurigram", division: "Rangpur", thanas: ["Bhurungamari", "Char Rajibpur", "Chilmari", "Kurigram Sadar", "Nageshwari", "Phulbari", "Rajarhat", "Raomari", "Ulipur"] },
  { name: "Lalmonirhat", division: "Rangpur", thanas: ["Aditmari", "Hatibandha", "Kaliganj", "Lalmonirhat Sadar", "Patgram"] },
  { name: "Nilphamari", division: "Rangpur", thanas: ["Dimla", "Domar", "Jaldhaka", "Kishoreganj", "Nilphamari Sadar", "Saidpur"] },
  { name: "Panchagarh", division: "Rangpur", thanas: ["Atwari", "Boda", "Debiganj", "Panchagarh Sadar", "Tetulia"] },
  { name: "Rangpur", division: "Rangpur", thanas: ["Badarganj", "Gangachhara", "Kaunia", "Mithapukur", "Pirgachha", "Pirganj", "Rangpur Sadar", "Taraganj"] },
  { name: "Thakurgaon", division: "Rangpur", thanas: ["Baliadangi", "Haripur", "Pirganj", "Ranisankail", "Thakurgaon Sadar"] },

  { name: "Habiganj", division: "Sylhet", thanas: ["Ajmiriganj", "Bahubal", "Baniyachong", "Chunarughat", "Habiganj Sadar", "Lakhai", "Madhabpur", "Nabiganj", "Shayestaganj"] },
  { name: "Moulvibazar", division: "Sylhet", thanas: ["Barlekha", "Juri", "Kamalganj", "Kulaura", "Moulvibazar Sadar", "Rajnagar", "Sreemangal"] },
  { name: "Sunamganj", division: "Sylhet", thanas: ["Bishwamvarpur", "Chhatak", "Dakshin Sunamganj", "Derai", "Dharampasha", "Dowarabazar", "Jagannathpur", "Jamalganj", "Sullah", "Sunamganj Sadar", "Tahirpur"] },
  { name: "Sylhet", division: "Sylhet", thanas: ["Balaganj", "Beanibazar", "Bishwanath", "Companiganj", "Dakshin Surma", "Fenchuganj", "Golapganj", "Gowainghat", "Jaintiapur", "Kanaighat", "Osmani Nagar", "Sylhet Sadar", "Zakiganj"] },
];

/** Return the canonical district name when the value matches a known district, else null. */
export function findDistrict(name: string): BdDistrict | null {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return null;
  return (
    BD_DISTRICTS.find((district) => district.name.toLowerCase() === normalized) ?? null
  );
}

/** Dhaka district is the Dhaka delivery zone; every other district is outside Dhaka. */
export function getDeliveryZoneForDistrict(districtName: string): DeliveryZone {
  const district = findDistrict(districtName);
  return district?.name === "Dhaka" ? "dhaka" : "outside_dhaka";
}

export function getThanasForDistrict(districtName: string): readonly string[] {
  return findDistrict(districtName)?.thanas ?? [];
}
