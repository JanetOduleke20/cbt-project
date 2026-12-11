<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class TopicsTableSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        $topicsBySection = [
            "Separation of Mixtures and Purification of Chemical Substances" => [
                "Pure and impure substances",
                "Boiling and melting points",
                "Elements, compounds and mixtures",
                "Chemical and physical changes",
                "Separation processes: Evaporation, simple and fractional distillation, sublimation, filtration, crystallization, paper and column chromatography, simple and fractional crystallization, magnetization, decantation",
            ],

            "Chemical Combination" => [
                "Laws of definite, multiple and reciprocal proportions",
                "Law of conservation of matter",
                "Gay Lussac's law of combining volumes",
                "Avogadro's law",
                "Chemical symbols, formulae, equations and their uses",
                "Relative atomic mass based on 12C=12",
                "The mole concept and Avogadro's number and stoichiometry of reactions",
            ],

            "Kinetic Theory of Matter and Gas Laws" => [
                "Phenomena to support the kinetic theory of matter using: melting, vapourization, boiling, freezing, condensation in terms of molecular motion and Brownian movement",
                "The laws of Boyle, Charles, Graham and Dalton (law of partial pressure); combined gas law, molar volume and atomicity of gases",
                "The ideal gas equation (PV = nRT)",
                "The relationship between vapour density of gases and the relative molecular mass",
            ],

            "Atomic Structure and Bonding" => [
                "The concept of atoms, molecules and ions, the works of Dalton, Millikan, Rutherford, Moseley, Thompson and Bohr",
                "Atomic structure, electron configuration, atomic number, mass number and isotopes",
                "Shapes of s and p orbitals",
                "The periodic table and periodicity of elements",
                "Chemical bonding: Electrovalency and covalency",
                "Hydrogen bonding and metallic bonding",
                "Coordinate bond as a type of covalent bond",
                "van der Waals' forces",
                "Shapes of simple molecules: linear, non-linear, tetrahedral and pyramidal",
                "Nuclear Chemistry: Radioactivity – Types and properties of radiations",
                "Nuclear reactions: uses and applications of natural and artificial radioactivity",
            ],

            "Air" => [
                "The natural gaseous constituents and their proportion in the air: nitrogen, oxygen, water vapour, carbon (IV) oxide and the noble gases (argon and neon)",
                "Air as a mixture and some uses of the noble gas",
            ],

            "Water" => [
                "Water as a product of the combustion of hydrogen and its composition by volume",
                "Water as a solvent, atmospheric gases dissolved in water and their biological significance",
                "Hard and soft water: Temporary and permanent hardness and methods of softening hard water",
                "Treatment of water for town supply",
                "Water of crystallization, efflorescence, deliquescence and hygroscopy",
            ],

            "Solubility" => [
                "Unsaturated, saturated and supersaturated solutions",
                "Solubility curves and simple deductions from them",
                "Solvents for fats, oil and paints and the use of such solvents for the removal of stains",
                "True and False solutions (Suspensions and colloids): Properties and examples",
            ],

            "Environmental Pollution" => [
                "Sources and effects of pollutants",
                "Air pollution: Examples of air pollutants such as H2S, CO, SO2, oxides of nitrogen, chlorofluorocarbons and dust",
                "Water pollution: Sewage and oil pollution",
                "Soil pollution: Oil spillage, biodegradable and non-biodegradable pollutants",
            ],

            "Acids, Bases and Salts" => [
                "General characteristics, properties and uses of acids, bases and salts",
                "Acids/base indicators, basicity of acids",
                "Normal, acidic, basic and double salts",
                "Acid defined as a substance whose aqueous solution furnishes H3O+ ions or as a proton donor",
                "Ethanoic, citric and tartaric acids as examples of naturally occurring organic acids",
                "Preparation of salts by neutralization, precipitation and action of acids on metals",
                "Qualitative comparison of the conductance of molar solutions of strong and weak acids and bases",
                "pH and pOH scale: Simple calculations",
                "Acid/base titrations",
                "Hydrolysis of salts: Simple examples such as NH4Cl, AlCl3, Na2CO3 and CH3COONa",
            ],

            "Oxidation and Reduction - Redox" => [
                "Oxidation in terms of the addition of oxygen or removal of hydrogen",
                "Reduction as removal of oxygen or addition of hydrogen",
                "Oxidation and reduction in terms of electron transfer",
                "Use of oxidation numbers: Oxidation and reduction treated as change in oxidation number",
                "IUPAC nomenclature of inorganic compounds using oxidation number",
                "Tests for oxidizing and reducing agents",
            ],

            "Electrolysis" => [
                "Electrolytes and non-electrolytes",
                "Faraday's laws of electrolysis",
                "Electrolysis of dilute H2SO4, aqueous CuSO4, CuCl2 solution, dilute and concentrated NaCl solutions and fused NaCl",
                "Factors affecting discharge of ions at the electrodes",
                "Uses of electrolysis: Purification of metals e.g. copper and production of elements and compounds (Al, Na, O2, Cl2 and NaOH)",
                "Electrochemical cells: Electrochemical series, half-cell reactions and electrode potentials",
                "Corrosion as an electrolytic process, cathodic protection of metals, painting, electroplating and coating with grease or oil",
            ],

            "Energy Changes" => [
                "Energy changes (ΔH) accompanying physical and chemical changes: dissolution of substances in/or reaction with water",
                "Endothermic (+ΔH) and exothermic (-ΔH) reactions",
                "Entropy as an order-disorder phenomenon: simple illustrations like mixing of gases and dissolution of salts",
                "Spontaneity of reactions: ΔGѳ = 0 as a criterion for equilibrium",
            ],

            "Rates of Chemical Reaction" => [
                "Elementary treatment of the following factors which can change the rate of a chemical reaction",
                "Temperature e.g. the reaction between HCl and Na2S2O3 or Mg and HCl",
                "Concentration/pressure e.g. the reaction between HCl and Na2S2O3, HCl and marble",
                "Surface area e.g. the reaction between marble and HCl with marble in powdered form or lumps",
                "Catalyst e.g. the decomposition of H2O2 or KClO3 in the presence or absence of MnO2",
                "Reaction rate curves",
                "Activation energy: Qualitative treatment of Arrhenius' law and the collision theory",
            ],

            "Chemical Equilibra" => [
                "Reversible reactions and factors governing the equilibrium position",
                "Dynamic equilibrium",
                "Le Chatelier's principle and equilibrium constant",
            ],

            "Non-metals and Their Compounds" => [
                "Hydrogen: commercial production from water gas and cracking of petroleum fractions, laboratory preparation, properties, uses and test for hydrogen",
                "Halogens: Chlorine as a representative element. Laboratory preparation, industrial preparation by electrolysis, properties and uses",
                "Hydrogen chloride and Hydrochloric acid: Preparation and properties. Chlorides and test for chlorides",
                "Oxygen: Laboratory preparation, properties and uses. Commercial production from liquid air",
                "Oxides: Acidic, basic, amphoteric and neutral, trioxygen (ozone) as an allotrope",
                "Sulphur: Uses and allotropes. Preparation, properties and uses of sulphur (IV) oxide",
                "Trioxosulphate (IV) acid and its salts",
                "Tetraoxosulphate (VI) acid: Commercial preparation (contact process only), properties and uses",
                "Hydrogen sulphide: Preparation and properties as a weak acid, reducing and precipitating agents",
                "Nitrogen: Laboratory preparation and production from liquid air",
                "Ammonia: Laboratory and industrial preparations (Haber Process only), properties and uses",
                "Ammonium salts and their uses, oxidation of ammonia to nitrogen (IV) oxide and trioxonitrate (V) acid",
                "Trioxonitrate (V) acid: Laboratory preparation from ammonia; properties and uses",
                "Trioxonitrate (V) salt: action of heat and uses",
                "Oxides of nitrogen: Properties",
                "The nitrogen cycle",
                "Carbon: Allotropes - Uses and properties",
                "Carbon (IV) oxide: Laboratory preparation, properties and uses",
                "Carbon (II) oxide: Laboratory preparation, properties including its effect on blood",
                "Coal: Different types, products obtained from destructive distillation of wood and coal",
                "Coke: Gasification and uses. Manufacture of synthesis gas and uses",
            ],

            "Metals and their compounds" => [
                "General properties of metals",
                "Alkali metals e.g. sodium",
                "Sodium hydroxide: Production by electrolysis of brine, its action on aluminium, zinc and lead ions",
                "Sodium trioxocarbonate (IV) and sodium hydrogen trioxocarbonate (IV): Production by Solvay process, properties and uses",
                "Sodium chloride: its occurrence in sea water and uses, the economic importance of sea water",
                "Alkaline-earth metals, e.g. calcium: calcium oxide, calcium hydroxide and calcium trioxocarbonate (IV); Properties and uses",
                "Preparation of calcium oxide from sea shells, the chemical composition of cement and the setting of mortar",
                "Aluminium: Purification of bauxite, electrolytic extraction, properties and uses",
                "Tin: Extraction from its ores. Properties and uses",
                "Metals of the first transition series: electron configuration, oxidation states, complex ion formation, formation of coloured ions, catalysis",
                "Iron: Extraction from sulphide and oxide ores, properties and uses, different forms of iron and advantages of steel over iron",
                "Copper: Extraction from sulphide and oxide ores, properties and uses. Preparation and uses of copper (II) Tetraoxosulphate (VI)",
                "Alloy: Steel, stainless steel, brass, bronze, type-metal, duralumin, soft solder, permallory and alnico (constituents and uses only)",
            ],

            "Organic Compounds" => [
                "Introduction to the tetravalency of carbon, the general formula, IUPAC nomenclature and the determination of empirical formula",
                "Aliphatic hydrocarbons: Alkanes - Homologous series, substitution reaction, examples and uses of halogenated products",
                "Isomerism: structural only (examples should not go beyond six carbon atoms)",
                "Petroleum: composition, fractional distillation and major products; cracking and reforming",
                "Petrochemicals, quality of petrol and meaning of octane number",
                "Alkenes: Isomerism - structural and geometric isomerism, additional and polymerization reactions",
                "Polythene and synthetic rubber as examples of products of polymerization and its use in vulcanization",
                "Alkynes: Ethyne - production from action of water on carbides, simple reactions and properties of ethyne",
                "Aromatic hydrocarbons e.g. benzene - structure, properties and uses",
                "Alkanols: Primary, secondary, tertiary - production of ethanol by fermentation and from petroleum by-products",
                "Local examples of fermentation and distillation, e.g. gin from palm wine",
                "Glycerol as a polyhydric alkanol",
                "Reactions of OH group - oxidation as a distinguishing test among primary, secondary and tertiary alkanols (Lucas test)",
                "Alkanals and alkanones: Chemical test to distinguish between alkanals and alkanones",
                "Alkanoic acids: Chemical reactions; neutralization and esterification",
                "Ethanedioic (oxalic) acid as an example of a dicarboxylic acid and benzene carboxylic acid as an example of an aromatic acid",
                "Alkanoates: Formation from alkanoic acids and alkanols - fats and oils as alkanoates",
                "Saponification: Production of soap and margarine from alkanoates and distinction between detergents and soaps",
                "Amines (Alkanamines): Primary, Secondary, and tertiary",
                "Carbohydrates: Classification - mono-, di- and polysaccharides; composition, chemical tests for simple sugars",
                "Hydrolysis of complex sugars e.g. cellulose from cotton and starch from cassava",
                "Uses of sugar and starch in the production of alcoholic beverages, pharmaceuticals and textiles",
                "Proteins: Primary structures, hydrolysis and tests (Ninhydrin, Biuret, Millon's and xanthoproteic)",
                "Enzymes and their functions",
                "Polymers: Natural and synthetic rubber; addition and condensation polymerization",
                "Methods of preparation, examples and uses. Thermoplastic and thermosetting plastics",
            ],

            "Chemistry and Industry" => [
                "Chemical industries: Types, raw materials and relevance",
                "Biotechnology",
            ],
        ];

        $insertData = [];
        foreach ($topicsBySection as $section => $topics) {
            $insertData[] = [
                "section" => $section,
                "topics" => json_encode($topics),
                "subject_id" => 4,
                "created_at" => $now,
                "updated_at" => $now,
            ];
        }

        DB::table('topics')->insert($insertData);
    }
}
