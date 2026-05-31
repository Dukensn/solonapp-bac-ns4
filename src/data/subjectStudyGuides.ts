export interface StudyGuide {
  essentiel: string;
  pointsClefs: string[];
  reperesBac: string;
  quiz: { question: string; rps: string }[];
}

export const SUBJECT_STUDY_GUIDES: Record<string, StudyGuide> = {
  "philo-1": {
    essentiel: `### Le Cours en Détail : L'existence et le temps

La question du temps et de l'existence est au cœur de la condition humaine. Étymologiquement, la **philosophie** vient du grec ancien *philein* ($\\phi\\iota\\lambda\\epsilon\\hat{\\iota}\\nu$, aimer, rechercher) et *sophia* ($\\sigma\\mathrm{o}\\phi\\acute{\\iota}\\alpha$, la sagesse ou la connaissance). Philosopher sur l'existence, c'est rechercher les fondements de notre "être-au-monde".

Contrairement aux objets inertes qui ne font que subir le temps de manière mécanique, l'homme **existe** (du latin *ex-sistere*, se tenir hors de soi, se projeter).

#### 1. Le temps mesurable vs le temps vécu (La double face du temps grec)
Les Grecs anciens distinguaient deux conceptions fondamentales du temps qui éclairent la philosophie contemporaine :
- **Chronos ($\\chi\\rho\\acute{o}\\nu\\mathrm{o}\varsigma$) :** C'est le temps physique homogène, linéaire et quantitatif des horloges. Chaque minute y est équivalente. **Henri Bergson** critique cette vision : pour lui, c'est de l'espace découpé, et non du temps pur.
- **Kairos ($\\kappa\\alpha\\iota\\rho\\acute{o}\varsigma$) :** Le temps de l'opportunité, le moment décisif ou le temps intérieur vécu. C'est ce que Bergson définit comme la **Durée** : le flux continu, qualitatif et indivisible de la conscience (exemple : 10 minutes d'ennui durent une éternité, tandis que 2 heures de plaisir passent en un instant).

#### 2. L'existence face à la finitude (Heidegger)
Martin Heidegger définit l'homme comme un *Dasein* (un "être-là" jeté dans le monde). Le caractère essentiel de l'existence humaine est d'être un **"être-pour-la-mort"** :
- **L'existence inauthentique :** L'homme fuit la pensée de sa propre mort dans le divertissement social permanent et les bavardages (le "On", ou le bavardage anonyme). Il oublie sa mortalité pour fuir l'angoisse.
- **L'existence authentique :** L'homme fait face de manière courageuse à sa finitude. C'est en prenant conscience de notre mort prochaine que nous pouvons donner un sens unique, urgent et précieux à chacune de nos décisions.`,
    pointsClefs: [
      "Distinction fondamentale chez **Henri Bergson** entre le temps physique homogène et la **Durée vécue** intérieure.",
      "Le concept de l'homme comme **Projet** : l'homme n'est pas figé, il construit son essence à travers ses choix (Jean-Paul Sartre).",
      "Le **Dasein** et l'**Être-pour-la-mort** de **Martin Heidegger** : assumer notre mortalité pour vivre de manière authentique."
    ],
    reperesBac: "Dans une dissertation sur le temps, utilisez l'exemple de la **mélodie** de Bergson : les notes se succèdent et se fondent les unes dans les autres, de sorte que la mélodie est indissociable du flux temporel continu.",
    quiz: [
      {
        question: "Quelle différence Bergson fait-il entre le temps de l'horloge et le temps vécu ?",
        rps: "Le temps de l'horloge divise le temps quantitativement comme de l'espace, alors que le temps vécu (la Durée) est un flux psychologique continu, qualitatif et indivisible."
      },
      {
        question: "Qu'est-ce que l'existence authentique selon Heidegger ?",
        rps: "C'est l'attitude de l'homme qui affronte l'angoisse de sa propre finitude (sa mort) au lieu de la fuir dans le divertissement et l'opinion publique anonyme."
      }
    ]
  },
  "philo-2": {
    essentiel: `### Le Cours en Détail : Désir et Bonheur

Le désir (du latin *desiderio*, regret d'une étoile disparue, nostalgie) est souvent perçu comme une source de souffrance. En grec classique, le désir correspond à l'un des moteurs de l'âme : la *epithumia* ($\\epsilon\\pi\\iota\\theta\\upsilon\\mu\\acute{\\iota}\\alpha$, l'appétence, l'élan corporel ou pulsionnel). Cependant, la recherche véritable du bonheur, ou *Eudaimonia* ($\\epsilon\\dot{\\upsilon}\\delta\\alpha\\iota\\mu\\mathrm{o}\\nu\\acute{\\iota}\\alpha$), passe par une éducation méthodique et ordonnée de nos désirs.

#### 1. Le désir comme manque et souffrance (Platon vs Schopenhauer)
Dans *Le Banquet* de Platon, Socrate explique que le désir naît de l'indigence (Pénia) et du manque historique. Si je désire, c'est que je ne possède pas ce dont je manque :
- Le désir non satisfait produit de la frustration ou de la douleur.
- Une fois le désir comblé, la satisfaction retombe et fait place à l'ennui, de sorte que l'homme est condamné à désirer d'autres illusions. C'est le cycle permanent de la frustration (Schopenhauer compare la vie humaine à un pendule oscillant sous cesse entre la souffrance du manque et l'ennui de la satiété).

#### 2. La sagesse stoïcienne et le contrôle des désirs (Épictète)
Pour atteindre le bonheur souverain, les stoïciens de l'Antiquité recommandent de différencier :
- **Ce qui dépend de nous :** Nos pensées, nos jugements critiques, nos désirs d'action, notre volonté.
- **Ce qui ne dépend pas de nous :** La météo, l'opinion des autres, la fortune matérielle, la maladie, la mort.
Le malheur survient lorsque nous désirons ardemment des choses extérieures hors de notre portée.

#### 3. Épicure, le plaisir et l'Ataraxie
Épicure prône une ascèse sélective des plaisirs pour parvenir à la paix de l'âme :
- **L'Aponie ($\\alpha\\pi\\mathrm{o}\\nu\\acute{\\iota}\\alpha$) :** L'absence complète de douleur physique dans le corps.
- **L'Ataraxie ($\\alpha\\tau\\alpha\\rho\\alpha\\xi\\acute{\\iota}\\alpha$) :** La tranquillité d'âme sans trouble.
Pour y parvenir, il classe nos aspirations :
- **Désirs naturels et nécessaires :** Se nourrir simplement, boire de l'eau claire, philosopher pour la sérénité. Ce sont les seuls indispensables au bonheur (*Eudaimonia*).
- **Désirs naturels et non nécessaires :** Consommer des produits délicats ou rares. Ils doivent être consommés prudemment sans dépendance.
- **Désirs vains (non naturels et non nécessaires) :** La gloire politique, le prestige, la richesse absolue. Illimités, ils conduisent à la ruine spirituelle et physique.`,
    pointsClefs: [
      "Le paradoxe de la recherche du bonheur : désirer le bonheur est universel, mais le désir permanent nous en éloigne en créant le manque.",
      "La distinction stoïcienne d'**Épictète** pour libérer l'esprit de l'angoisse.",
      "Le plaisir comme absence de douleur physique et de trouble de l'âme (l'**Aponie** et l'**Ataraxie** d'Épicure)."
    ],
    reperesBac: "Si le sujet lie Désir et Technique, montrez comment la société de consommation moderne crée des désirs artificiels (vains) impossibles à satisfaire pleinement, condamnant l'homme au mal-être.",
    quiz: [
      {
        question: "Quelle est la métaphore utilisée par Schopenhauer pour décrire l'insatiabilité du désir ?",
        rps: "Il compare l'existence humaine à un pendule qui oscille perpétuellement entre la souffrance (quand le désir n'est pas comblé) et l'ennui (quand il est satisfait)."
      },
      {
        question: "Quels désirs faut-il privilégier selon Épicure pour atteindre le bonheur ?",
        rps: "Il faut privilégier uniquement les désirs naturels et nécessaires (se nourrir, avoir des amis, méditer), car ils sont faciles à satisfaire et suppriment la souffrance."
      }
    ]
  },
  "maths-1": {
    essentiel: `### Le Cours en Détail : Calcul Intégral

Le calcul intégral est l'outil mathématique fondamental pour calculer des aires géométriques sous des courbes, modéliser des cumuls (en physique, économie) et résoudre des équations différentielles.

#### 1. Définition et lien avec la Primitive
Soit $f$ une fonction continue sur un intervalle $[a, b]$. 
Si $F$ est une primitive de $f$ sur cet intervalle (c'est-à-dire que $F'(x) = f(x)$), alors l'intégrale de $f$ entre $a$ et $b$ est :
$$\\int_{a}^{b} f(x)\\, dx = [F(x)]_a^b = F(b) - F(a)$$

#### 2. Propriétés fondamentales à connaître
- **Linéarité :** 
  $$\\int_{a}^{b} (\\alpha f(x) + \\beta g(x))\\, dx = \\alpha \\int_{a}^{b} f(x)\\, dx + \\beta \\int_{a}^{b} g(x)\\, dx$$
- **Relation de Chasles :** Pour tout $c \\in [a, b]$ :
  $$\\int_{a}^{b} f(x)\\, dx = \\int_{a}^{c} f(x)\\, dx + \\int_{c}^{b} f(x)\\, dx$$
- **Positivité et ordre :** Si $f(x) \\ge 0$ sur $[a, b]$ avec $a \\le b$, alors l'intégrale est positive et correspond exactement à l'aire délimitée par la courbe de $f$, l'axe des abscisses et les droites d'équations $x = a$ et $x = b$ (en unités d'aire).

#### 3. Technique majeure : L'Intégration par Parties (IPP)
Elle découle de la dérivée du produit d'un couple de fonctions $(uv)' = u'v + uv'$ :
$$\\int_{a}^{b} u(x)v'(x)\\, dx = [u(x)v(x)]_a^b - \\int_{a}^{b} u'(x)v(x)\\, dx$$
*Astuce ALPES* pour le choix de $u(x)$ : **A**rcsin/Arccos, **L**ogarithme (ln), **P**olynôme, **E**xponentielle, **S**inus/Cosinus. La fonction la plus proche du début de l'acronyme ALPES est choisie comme $u(x)$.`,
    pointsClefs: [
      "L'intégrale est un opérateur linéaire qui calcule l'**aire algébrique** sous la courbe.",
      "Savoir repérer et calculer les primitives usuelles ($x^n \\to \\frac{x^{n+1}}{n+1}$, $e^{ux} \\to \\frac{1}{u}e^{ux}$).",
      "Maîtriser l'intégration par parties, incontournable au Bac SMP et SVT."
    ],
    reperesBac: "Pour le calcul de l'aire entre deux courbes $C_f$ et $C_g$ où $f(x) \\ge g(x)$, l'aire est donnée par l'intégrale : $\\int_{a}^{b} (f(x) - g(x))\\, dx$. N'oubliez pas d'indiquer l'unité de mesure d'aire $u.a.$ dans vos réponses !",
    quiz: [
      {
        question: "Donnez la formule d'intégration par parties (IPP).",
        rps: "$\\int_{a}^{b} u(x)v'(x)\\,dx = [u(x)v(x)]_a^b - \\int_{a}^{b} u'(x)v(x)\\,dx$"
      },
      {
        question: "Quelle est la primitive de la fonction $f(x) = \\frac{1}{x}$ sur $]0, +\\infty[$ ?",
        rps: "La primitive de $1/x$ est $F(x) = \\ln(x) + C$, où $C$ est une constante réelle."
      }
    ]
  },
  "maths-2": {
    essentiel: `### Le Cours en Détail : Nombres Complexes

Les nombres complexes étendent l'ensemble des réels $\\mathbb{R}$ à un nouvel ensemble $\\mathbb{C}$, permettant de résoudre des équations du second degré à discriminant négatif et d'interpréter élégamment les rotations géométriques.

#### 1. L'écriture algébrique et le nombre imaginaire $i$
Il existe un nombre imaginaire $i$ tel que :
$$i^2 = -1$$
Tout nombre complexe $z \\in \\mathbb{C}$ s'écrit de manière unique sous sa forme algébrique :
$$z = x + iy \\quad (x, y \\in \\mathbb{R})$$
- $x = \\text{Re}(z)$ est la **partie réelle**.
- $y = \\text{Im}(z)$ est la **partie imaginaire**.
Le conjugué de $z$ est $\\bar{z} = x - iy$.

#### 2. Formes trigonométrique et exponentielle
- **Le module de $z$ ($|z|$) :** modélise la distance à l'origine dans le plan complexe.
  $$|z| = \\sqrt{x^2 + y^2}$$
- **L'argument de $z$ ($\\theta = \\arg(z)$) :** angle par rapport à l'axe des réels.
  $$\\cos(\\theta) = \\frac{x}{|z|}, \\quad \\sin(\\theta) = \\frac{y}{|z|}$$
- **La forme exponentielle :** très pratique pour les produits et quotients.
  $$z = |z|e^{i\\theta}$$

#### 3. Résolution d'équations dans $\\mathbb{C}$
Pour une équation du second degré $az^2 + bz + c = 0$ avec $a, b, c \\in \\mathbb{R}$ et un discriminant $\\Delta = b^2 - 4ac < 0$ :
L'équation admet deux solutions complexes conjuguées :
$$z_1 = \\frac{-b - i\\sqrt{-\\Delta}}{2a}, \\quad z_2 = \\frac{-b + i\\sqrt{-\\Delta}}{2a}$$`,
    pointsClefs: [
      "La notion fondamentale que $i^2 = -1$. Ne jamais laisser de $i^2$ non simplifié.",
      "Le calcul du module $|z|$ et de l'argument $\\theta$ pour passer à la forme trigonométrique ou exponentielle.",
      "Comprendre les formules d'Euler et de Moivre pour simplifier des expressions trigonométriques complexes."
    ],
    reperesBac: "En géométrie, rappelez-vous que $|z_B - z_A|$ correspond précisément à la longueur du segment $[AB]$, et que $\\arg(\\frac{z_C - z_A}{z_B - z_A})$ donne la mesure de l'angle orienté $(\\overrightarrow{AB}, \\overrightarrow{AC})$.",
    quiz: [
      {
        question: "Quelle est la forme exponentielle du nombre complexe $z = 1 + i$ ?",
        rps: "Le module est $|z| = \\sqrt{1^2+1^2} = \\sqrt{2}$. L'argument $\\theta$ vérifie $\\cos\\theta = 1/\\sqrt{2} = \\sqrt{2}/2$ et $\\sin\\theta = \\sqrt{2}/2$, d'où $\\theta = \\pi/4$. Donc $z = \\sqrt{2}e^{i\\pi/4}$."
      },
      {
        question: "Quelles sont les solutions de l'équation $z^2 + 4 = 0$ ?",
        rps: "L'équation s'écrit $z^2 = -4$. Puisque $-4 = 4i^2$, les deux solutions complexes sont $z = 2i$ et $z = -2i$."
      }
    ]
  },
  "svt-1": {
    essentiel: `### Le Cours en Détail : La Photosynthèse

La photosynthèse est le processus de conversion biochimique de l'énergie lumineuse solaire en énergie chimique (molécules organiques) réalisé par les producteurs primaires chlorophylliens.

#### 1. L'équation globale de la photosynthèse
$$6\\text{CO}_2 + 6\\text{H}_2\\text{O} + \\text{Énergie lumineuse} \\rightarrow \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2$$
Ce processus prend place dans un organite cellulaire spécifique des cellules végétales : le **chloroplaste**.

#### 2. Les deux phases complémentaires du mécanisme
La photosynthèse se divise en deux étapes couplées mais distinctes :

##### A. La Phase Photochimique (dépendante de la lumière)
Elle a lieu dans la membrane des **thylakoïdes**.
- La chlorophylle absorbe les photons lumineux, ce qui excite des électrons.
- L'eau est oxydée (photolyse de l'eau) : $2\\text{H}_2\\text{O} \\rightarrow \\text{O}_2 + 4\\text{H}^+ + 4e^-$. Cela libère de l'oxygène ($\\text{O}_2$).
- Les électrons circulent dans une chaîne de transporteurs, synthétisant des molécules énergétiques (ATP) et des transporteurs réduits ($\\text{RH}_2$).

##### B. La Phase Chimique (non directement dépendante de la lumière, cycle de Calvin)
Elle se produit dans le **stroma** du chloroplaste.
- Le dioxyde de carbone ($\\text{CO}_2$) est fixé et incorporé.
- L'ATP et les molécules réduites ($\\text{RH}_2$) formés lors de la phase précédente sont consommés pour réduire le $\\text{CO}_2$ en sucres simples (comme le glucose ou l'amidon).`,
    pointsClefs: [
      "Le chloroplaste possède une double membrane, un stroma fluide et des empilements de sacs nommés thylakoïdes.",
      "Le rôle de la **chlorophylle** (pigment sélectif absorbant principalement la lumière rouge et bleue, réfléchissant la lumière verte).",
      "Le couplage énergétique direct entre la phase photochimique (thylakoïde) et la phase chimique ou Cycle de Calvin (stroma)."
    ],
    reperesBac: "Au Bac SVT, apprenez à faire un schéma block clair du chloroplaste, en y dessinant l'entrée de l'eau et sa photolyse avec libération de $O_2$ dans le thylakoïde, et l'entrée de $CO_2$ converti en sucre dans le stroma.",
    quiz: [
      {
        question: "D'où provient l'oxygène ($O_2$) libéré par la photosynthèse ?",
        rps: "Il provient de la photolyse de la molécule d'eau ($H_2O$) lors de la phase photochimique se déroulant dans la membrane des thylakoïdes."
      },
      {
        question: "Quels sont les deux produits essentiels de la phase photochimique nécessaires au cycle de Calvin ?",
        rps: "Ce sont l'ATP (énergie chimique) et les transporteurs réduits de type $RH_2$ (pouvoir réducteur)."
      }
    ]
  },
  "hist-1": {
    essentiel: `### Le Cours en Détail : L'Occupation Américaine (1915-1934)

L'occupation militaire d'Haïti par les troupes de l'armée des États-Unis (United States Marine Corps) est un événement historique charnière du XXe siècle haïtien, redéfinissant l'économie, la politique et la souveraineté du pays.

#### 1. Les Causes du Débarquement (28 juillet 1915)
- **Instabilité politique chronique :** De 1908 à 1915, Haïti connaît 7 présidents successifs, renversés ou assassinés (aboutissant au lynchage sanglant de Guillaume Sam).
- **Intérêts financiers étrangers :** Les banques américaines et françaises géraient la dette d'Haïti. Le transfert de la réserve d'or haïtienne vers la National City Bank de New York suscite la méfiance.
- **La doctrine Monroe et la guerre mondiale :** Les États-Unis craignaient que l'Allemagne ne profite de l'anarchie pour établir une base militaire en Haïti.

#### 2. Les aspects de l'occupation
Les forces américaines contrôlent le pays d'une main de fer :
- **Perte de souveraineté :** Dissolution du Parlement, réécriture de la Constitution (permettant la propriété terrière des étrangers).
- **Le Corvées et travaux forcés :** Rétablissement du travail obligatoire pour la construction des routes. Cela déclenche le soulèvement paysan mené par **Charlemagne Péralte** et **Benoît Batraville** (guerillas des **Cacos**). Les deux leaders seront capturés et exécutés.
- **Modernisation infrastructurelle :** Construction de lignes téléphoniques, de routes pavées, d'hôpitaux et réorganisation de la gendarmerie nationale pour le maintien de l'ordre.

#### 3. La fin de l'Occupation (1934)
Suite à des mouvements étudiants contestataires (grève de Damien en 1929) et à un mécontentement international, le président américain Franklin D. Roosevelt décide de retirer les troupes dans le cadre de sa politique de "Bon Voisinage" le 21 août 1934.`,
    pointsClefs: [
      "Le déclencheur immédiat : le massacre de prisonniers politiques par le général président Sam, provoquant la panique et son assassinat.",
      "La résistance héroïque de **Charlemagne Péralte**, leader nationaliste de la résistance armée Cacos contre l'impérialisme américain.",
      "Les répercussions à long terme : centralisation définitive du pouvoir à Port-au-Prince et dépendance accrue envers New York."
    ],
    reperesBac: "Si vous traitez ce sujet dans une dissertation historique, structurez votre argumentation en trois parties : I. Les causes complexes (politiques et géopolitiques), II. Le bilan mitigé de l'occupation (infrastructures vs atteintes aux libertés et résistance), III. La désoccupation et ses séquelles économiques.",
    quiz: [
      {
        question: "Quelle grève étudiante historique a précipité le départ des troupes américaines d'Haïti ?",
        rps: "C'est la grève des étudiants de l'École Nationale d'Agriculture de Damien en 1929."
      },
      {
        question: "Qui est le chef de file de la résistance armée des Cacos contre l'occupation américaine ?",
        rps: "C'est Charlemagne Péralte, trahi et assassiné en 1919, érigé en martyr national."
      }
    ]
  },
  "phys-1": {
    essentiel: `### Le Cours en Détail : Mécanique de Newton

Les lois de la dynamique classique de Newton permettent de prédire et calculer avec exactitude la trajectoire et le mouvement des corps physiques sous l'effet de diverses forces appliquées.

#### 1. Première Loi : Le Principe d'Inertie
Dans un référentiel galiléen, si un système physique n'est soumis à aucune force (ou à des forces qui se compensent), alors il est soit au repos, soit animé d'un mouvement rectiligne uniforme :
$$\\sum \\vec{F} = \\vec{0} \\iff \\vec{v} = \\text{constante}$$

#### 2. Deuxième Loi : Principe Fondamental de la Dynamique (PFD)
C'est la loi mathématique la plus systématique pour l'étude des mouvements. Au sein d'un référentiel galiléen, la somme vectorielle des forces subies par un système de masse constante $m$ est égale au produit de sa masse par le vecteur accélération $\\vec{a}$ :
$$\\sum \\vec{F} = m \\cdot \\vec{a}$$
L'accélération $\\vec{a}$ est la dérivée du vecteur vitesse $\\vec{v}$ par rapport au temps, elle-même dérivée du vecteur position du centre d'inertie $\\vec{OM}$ :
$$\\vec{a} = \\frac{d\\vec{v}}{dt} = \\frac{d^2\\vec{OM}}{dt^2}$$

#### 3. Troisième Loi : Principe des Actions Réciproques
Si un corps $A$ exerce une force $\\vec{F}_{A/B}$ sur un corps $B$, alors le corps $B$ exerce instantanément sur le corps $A$ une force d'intensité égale mais de sens opposé :
$$\\vec{F}_{B/A} = -\\vec{F}_{A/B}$$`,
    pointsClefs: [
      "Le rôle crucial du **Référentiel Galiléen** : les trois lois de Newton n'y sont valables que par rapport à ces référentiels.",
      "Calcul des projections scalaires des coordonnées de l'accélération sur les axes (Ox, Oy, Oz) pour déterminer les équations horaires du mouvement.",
      "Le mouvement de chute libre où la seule force de gravitation s'applique ($\\vec{a} = \\vec{g}$)."
    ],
    reperesBac: "Lors d'un exercice de cinématique, listez toujours les 4 étapes : 1. Définir le système, 2. Définir le référentiel d'étude (supposé galiléen), 3. Faire l'inventaire des forces (ex: Poids, Réactions), 4. Appliquer le PFD et projeter les coordonnées.",
    quiz: [
      {
        question: "Exprimez algébriquement le lien direct entre accélération, vitesse et position d'un mobile.",
        rps: "$a(t) = \\frac{dv}{dt} = \\frac{d^2x}{dt^2}$. L'accélération est la dérivée par rapport au temps de la vitesse, qui est elle-même la dérivée de l'abscisse."
      },
      {
        question: "Donnez l'énoncé mathématique de la deuxième loi de Newton.",
        rps: "$\\sum \\vec{F} = m \\cdot \\vec{a}$, avec la masse $m$ en kg et l'accélération $\\vec{a}$ en m/s²."
      }
    ]
  },
  "chim-1": {
    essentiel: `### Le Cours en Détail : Équilibres Acido-Basiques

L'étude des réactions acido-basiques est incontournable en chimie des solutions. Elle repose sur le pH, la force des acides et des bases et les systèmes tampons.

#### 1. Le pH et l'autoprotolyse de l'eau
Le potentiel hydrogène (pH) mesure l'acidité d'une solution aqueuse, c'est-à-dire sa concentration en ions hydronium $[H_3O^+]$ :
$$\\text{pH} = -\\log [H_3O^+] \\iff [H_3O^+] = 10^{-\\text{pH}}$$
L'eau subit en permanence l'autoprotolyse, caractérisée par le produit ionique $K_e$ :
$$K_e = [H_3O^+][OH^-] = 10^{-14} \\quad (\\text{à } 25^\\circ\\text{C})$$

#### 2. Couples acide-base et constante d'acidité $K_a$
Selon Bronsted, un acide est capable de céder un proton $H^+$, alors qu'une base peut en capter un.
Pour l'équilibre : $AH + H_2O \\rightleftharpoons A^- + H_3O^+$, la constante d'acidité est :
$$K_a = \\frac{[A^-][H_3O^+]}{[AH]}$$
On définit également : $\\text{pK}_a = -\\log K_a$.
Deux limites sont primordiales :
- Si $\\text{pH} < \\text{pK}_a$, l'espèce acide $AH$ prédomine dans la solution.
- Si $\\text{pH} > \\text{pK}_a$, l'espèce conjuguée basique $A^-$ minoritaire prédomine.

#### 3. Solutions Tampons
Une solution tampon est un mélange d'un acide faible et de sa base conjuguée en proportions similaires. Sa propriété remarquable est que son **pH ne varie presque pas** lors de l'ajout modéré d'acides forts, de bases fortes ou lors d'une dilution.`,
    pointsClefs: [
      "La formule logarithmique reliant pH et concentration en protons.",
      "Un acide est dit fort si sa dissociation dans l'eau est totale ($\\text{pH} = -\\log C$). Il est faible si sa dissociation est partielle.",
      "La notion de zone de virage lors des dosages colorimétriques : pour repérer l'équivalence d'un titrage, un indicateur coloré opportun doit voir son $\\text{pK}_a$ inclus dans le saut de pH."
    ],
    reperesBac: "Si le sujet de chimie du Bac vous demande de calculer le pH à la demi-équivalence d'un dosage acide faible/base forte, appliquez immédiatement le fait remarquable : $\\text{pH} = \\text{pK}_a$ !",
    quiz: [
      {
        question: "Donnez la relation reliant le pH, le pKa et les concentrations de l'acide faible (AH) et sa base conjuguée (A-).",
        rps: "$\\text{pH} = \\text{pK}_a + \\log\\left(\\frac{[A^-]}{[AH]}\\right)$"
      },
      {
        question: "Définissez le produit ionique de l'eau ($K_e$) à 25°C.",
        rps: "$K_e = [H_3O^+][OH^-] = 10^{-14}$. Il reste constant pour toutes les solutions aqueuses."
      }
    ]
  }
};

export const getSubjectStudyGuide = (id: string, title: string, matiere: string): StudyGuide => {
  // If we have a custom guide pre-configured, return it
  if (SUBJECT_STUDY_GUIDES[id]) {
    return SUBJECT_STUDY_GUIDES[id];
  }

  // Generative fallback study guide utilizing Markdown and precise pedagogical cues based on metadata
  return {
    essentiel: `### Le Cours en Détail : ${title} (${matiere})

L'étude approfondie du thème de révision **"${title}"** est essentielle pour obtenir une note solide à l'examen d'état du Baccalauréat. 

#### 1. Introduction et Définition de base
Le sujet **"${title}"** s'inscrit au programme officiel d'études de la matière **${matiere}**. Il englobe l'apprentissage rigoureux des principes théoriques, des concepts fondations et de leurs illustrations pratiques. Pour l'étudier efficacement, vous devez d'abord vous approprier la définition exacte des mots-clés du titre et comprendre les formules ou théories de base qui décrivent ces phénomènes.

#### 2. Développement et Enjeux clés d'études
- **Les axiomes principaux :** Chaque science physique, mathématique ou humaine repose sur des lois structurelles clés à retenir (ex : théorèmes, mouvements, doctrines politiques, règles de conjugaison ou d'orthographe).
- **Les démonstrations types :** Au Bac haïtien, les épreuves évaluent votre aptitude à reproduire des démonstrations complètes, à rédiger des dissertations cohérentes en français ou créole, ou à effectuer des calculs de stœchiométrie chimiques. 
- **Les pièges fréquents à éviter :** Ne pas se tromper dans les unités de mesure lors des calculs de physique (toujours repasser dans les unités du système international) ou éviter le hors-sujet et l'absence de citations précises lors des épreuves littéraires.`,
    pointsClefs: [
      `Comprendre le cadre général et le vocabulaire technique associé à **"${title}"**.`,
      `Maîtriser les méthodes de résolution d'exercices ou de problématiques sur ce sujet.`,
      `Connaître les schémas d'exemples clés généralement proposés aux examens précédents.`
    ],
    reperesBac: `Pour briller sur ce sujet, entraînez-vous régulièrement à réécrire les résumés et formules de mémoire. Pour les matières scientifiques, portez un soin particulier aux étapes intermédiaires de vos calculs et explications.`,
    quiz: [
      {
        question: `Quels sont les termes ou concepts clés de ${title} ?`,
        rps: `Les concepts clés de ce sujet regroupent l'ensemble des définitions indispensables abordées dans le support de cours. Prenez le temps de solliciter Maître Solon ou d'utiliser le bouton de test oral pour valider que vous savez les exprimer simplement.`
      },
      {
        question: `Comment se préparer au mieux pour une épreuve du Bac liée à ${title} ?`,
        rps: `Suivez une démarche en trois phases : 1. Lisez cette fiche de révision, 2. Utilisez le bouton "Étudier avec l'IA" pour approfondir les notions floues, puis 3. Testez-vous en cliquant sur "Test oral" pour obtenir des corrections progressives vocales.`
      }
    ]
  };
};
