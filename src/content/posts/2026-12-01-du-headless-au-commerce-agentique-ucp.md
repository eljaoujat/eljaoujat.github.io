---
title: "Du headless au commerce agentique : UCP comme suite naturelle"
description: "Les agents IA commencent à passer commande. Comment un marchand headless, par exemple sur SAP Commerce Cloud, peut s'ouvrir à eux avec UCP, un adaptateur et la bonne observabilité."
og_image_url: "https://eljoujat.github.io/images/ucp/ucp-vs-api.webp"
lang: FR
---
## Les agents commencent à acheter

Les agents IA ne se contentent plus de recommander des produits : ils passent commande. Les chiffres publiés par [Forter](https://www.forter.com/blog/agentic-transaction-data/) en novembre 2026, sur 60 jours de transactions de son réseau, donnent une première mesure.

| Indicateur | Valeur |
| --- | --- |
| Part des commandes passées par un agent | Environ 1 sur 10 000 |
| Évolution | 25 fois plus de commandes d'agents par jour qu'au premier semestre 2026 |
| Marchands concernés sur 30 jours | 60 % ont reçu au moins une commande d'agent, 9 % plus de 100 |
| Panier moyen | 227 $ pour un agent, 133 $ pour un humain |

Le trafic se concentre déjà sur quelques agents : Muse en porte 49 %, l'agent de ChatGPT 22 %, Grok 14 % et Instinct 9 %. Le volume reste faible, mais la pente est forte, et ces commandes pèsent plus lourd que la moyenne.

L'autre face du sujet, c'est l'échec. Une étude Visa citée par Forter mesure un taux de réussite moyen de 57,2 % sur 15 parcours d'achat. Forter observe aussi qu'un checkout en headless prend 5 à 10 secondes, contre 5 à 10 minutes quand l'agent pilote un navigateur comme un humain.

Pour un marchand, l'enjeu est donc double. Bloquer les agents, c'est refuser des clients qui s'en servent pour acheter. Les laisser se débrouiller dans le front, c'est accepter qu'une commande sur deux n'aboutisse pas. La vraie question devient : par quelle porte les faire entrer ?

Une précision sur la source : Forter vend des solutions anti-fraude et de paiement. Ses chiffres décrivent son réseau et donnent une tendance, pas une mesure du marché.

## Ce dont un agent a besoin pour acheter

Un agent a besoin de trois choses : savoir ce que la boutique sait faire, le faire sans passer par l'écran, et payer de façon sûre. C'est exactement le périmètre d'[UCP](https://ucp.dev), le Universal Commerce Protocol lancé par Google et Shopify en janvier 2026.

UCP repose sur quelques briques simples :

- Un profil publié par le marchand à une adresse connue, `/.well-known/ucp`. L'agent le lit pour découvrir ce que la boutique propose.
- Des capabilities standard : recherche dans le catalogue, panier, checkout, suivi de commande. Des extensions ajoutent les remises, la livraison ou la fidélité.
- Une négociation : l'agent et le marchand comparent ce qu'ils savent faire et ne gardent que l'intersection.
- Un paiement par jeton. L'agent ne manipule jamais la carte ; le marchand encaisse via son propre prestataire de paiement.
- Plusieurs transports pour le même contrat : REST, MCP ou A2A.

Un point d'architecture compte beaucoup : le marchand reste « merchant of record ». Il garde ses prix, ses règles, son stock et la relation client. L'agent n'est qu'un nouveau canal qui parle une langue commune.

Autre détail utile : quand l'agent ne peut pas finir seul (validation 3-D Secure, information manquante), le checkout renvoie un lien `continue_url` pour que l'acheteur termine sur le site. Le protocole prévoit donc dès le départ le passage de relais à l'humain.

## Le headless était la première étape

Le headless a séparé le front du moteur e-commerce. UCP fait le même geste, un cran plus loin : l'API n'est plus lue par un développeur, elle est découverte par un agent.

Il y a quelques années, on a découplé la vitrine du moteur pour servir le site, l'app mobile, les bornes ou les marketplaces avec une seule API. Sur SAP Commerce Cloud, c'est le rôle de l'API OCC. Ce découpage a fait le gros du travail : les règles de prix, de stock et de commande sont déjà accessibles sans écran.

Mais une API headless reste pensée pour un développeur. C'est lui qui lit la documentation, choisit les appels et les enchaîne dans le bon ordre. Le code décide quoi appeler, et envoie la même requête à chaque fois.

Avec un agent, c'est l'appelant qui décide, au fil de la conversation. Il lui faut donc un contrat qu'il peut découvrir seul, et le même d'un marchand à l'autre. C'est ce qu'ajoute UCP : il ne remplace pas l'API headless, il l'expose dans une langue commune.

Autrement dit, un marchand qui a déjà une API headless propre a fait une grande partie du chemin. Il lui reste à traduire.

![Schéma : le même moteur SAP Commerce Cloud appelé par des agents via UCP, et par les canaux classiques via l'API OCC](/images/ucp/ucp-vs-api.webp)

## Trois scénarios d'intégration

Tout dépend de ce que votre plateforme sait déjà faire. On peut distinguer trois cas, du plus simple au plus ouvert.

### Scénario 1 : la plateforme parle déjà UCP

Certaines plateformes intègrent UCP nativement, comme Shopify ou Salesforce Commerce. Le travail consiste alors à activer, configurer et tester, souvent depuis Google Merchant Center.

C'est le chemin le plus court. La limite, c'est que le périmètre exposé suit le rythme de l'éditeur. Une règle métier très spécifique, un parcours B2B ou une promotion complexe ne seront pas forcément couverts. Il faut vérifier capability par capability ce qui est réellement pris en charge.

![Scénario 1 : la plateforme parle déjà UCP — l'agent IA appelle l'UCP natif, relié à la plateforme e-commerce, à l'ERP, à l'OMS et au PSP](/images/ucp/scenario-1.webp)

### Scénario 2 : une API headless et un adaptateur UCP

C'est le cas de nombreuses plateformes d'entreprise, dont SAP Commerce Cloud : l'API headless existe, mais pas encore de surface UCP native. On peut alors placer un adaptateur entre les deux.

L'adaptateur a un rôle précis :

- publier le profil `/.well-known/ucp` et les capabilities choisies ;
- traduire chaque opération UCP vers les appels de l'API existante, par exemple la création d'un checkout vers les appels OCC de panier, d'adresse et de mode de livraison ;
- traduire les réponses dans les statuts UCP : `incomplete` s'il manque une information, `ready_for_complete` quand tout est prêt, `requires_escalation` quand l'acheteur doit finir sur le site ;
- gérer ce que l'API ne gère pas toujours : la correspondance entre session UCP et panier, les clés d'idempotence et la signature des messages.

Une règle d'architecture me semble essentielle : l'adaptateur traduit, il ne décide pas. Les prix, le stock, les taxes et la validation de commande restent dans le moteur e-commerce. Si l'adaptateur commence à recalculer un total ou à dupliquer une règle de promotion, on crée deux sources de vérité, et donc des écarts.

Ce scénario a deux avantages. On réutilise l'API et les règles déjà en place, sans refonte. Et on choisit finement ce qu'on expose aux agents. Le prix à payer : un composant de plus à opérer, et les versions d'UCP à suivre.

![Scénario 2 : l'agent IA passe par un adaptateur UCP qui traduit vers l'API headless existante, avec l'observabilité branchée sur l'adaptateur](/images/ucp/scenario-2.webp)

### Scénario 3 : vos clients branchent leurs propres agents

Une fois l'adaptateur en place, il ne sert pas qu'aux agents grand public comme Gemini ou ChatGPT. Vos clients B2B peuvent y brancher leurs propres agents : un agent achats, un agent de réassort, un agent de service client.

L'adaptateur devient alors un point d'entrée unique pour tous les agents. Il porte des responsabilités en plus : des quotas et des droits par agent, une file d'attente pour absorber les pics, et une reprise sur erreur qui ne crée jamais de doublon.

![Scénario 3 : les agents achats, réassort et service client des clients passent par le même adaptateur UCP](/images/ucp/scenario-3.webp)

## L'observabilité, le point qu'on oublie

Un agent ne se plaint pas : il abandonne. Sans observabilité dédiée, un parcours agent qui échoue ne laisse presque aucune trace exploitable.

Trois choses me semblent indispensables :

- Savoir qui appelle. Chaque requête doit porter l'identité de l'agent et, quand c'est possible, celle de l'utilisateur pour qui il agit. UCP prévoit pour cela un profil d'agent et des messages signés.
- Suivre le parcours de bout en bout. Un même identifiant de trace doit relier l'appel de l'agent, l'adaptateur, l'API headless et le traitement de commande jusqu'à l'ERP. Sur SAP Commerce Cloud, c'est un vrai sujet : le traitement de commande est asynchrone, et la trace se coupe facilement entre deux étapes. Il faut donc propager l'identifiant explicitement, par exemple dans un attribut de la commande.
- Mesurer le bon indicateur. Forter le rappelle : le taux d'autorisation bancaire ne compte que les agents arrivés jusqu'au paiement. L'indicateur utile, c'est le taux de complétion par agent : combien de checkouts créés finissent en commande, et où les autres s'arrêtent.

Enfin, il faut surveiller les comportements anormaux. Toujours selon Forter, la part des tentatives de fraude automatisées a doublé en deux mois, avec un cas où des centaines de « clients » venaient en réalité de quelques dizaines d'appareils. Un pic soudain de commandes d'un même agent, ou une boucle de retries, doit déclencher une alerte.

## Ce que cette architecture rend possible

Avec un point d'entrée standard, vos clients peuvent brancher leur solution agentique sur votre système e-commerce sans projet d'intégration spécifique. Quelques cas d'usage concrets :

| Cas d'usage | Ce que fait l'agent | Ce que l'architecture doit garantir |
| --- | --- | --- |
| Commandes en masse B2B | Passe des centaines de lignes ou de commandes à partir d'un besoin d'achat | Quotas par client, file d'attente, prix contractuels respectés |
| Retries automatiques | Relance une commande après une erreur réseau ou un timeout | Clés d'idempotence : la même demande ne crée jamais deux commandes |
| Réassort | Recommande quand le stock du client passe sous un seuil | Droits limités par agent, plafond de montant, validation humaine au-delà |
| Self-service pour agents | Suit une commande, demande un retour, récupère une facture | Capability de commande et webhooks, sans passer par le service client |
| Questions avant achat | Interroge les conditions de livraison ou de retour | Capability de questions-réponses alimentée par les pages de politique |

Le point commun de ces cas, c'est la robustesse. Un humain qui voit une erreur réessaie une fois ; un agent peut réessayer cent fois en une minute. L'idempotence, les quotas et la reprise sur erreur ne sont plus des détails techniques : ce sont des conditions pour ouvrir la porte en confiance.

## En résumé

Le headless vous a rendu multicanal. UCP peut vous rendre accessible aux agents, et un adaptateur suffit souvent pour faire le pont.

Si votre plateforme expose déjà une API headless propre, vous avez fait une grande partie du chemin. Le reste tient en quatre chantiers : choisir les capabilities à exposer, construire un adaptateur qui traduit sans décider, sécuriser les appels répétés, et rendre chaque parcours agent visible de bout en bout.

## Sources

- [Forter, What Agentic Transaction Data Says About How Muse, Instinct, and Grok Shop](https://www.forter.com/blog/agentic-transaction-data/), novembre 2026
- [Spécification UCP](https://ucp.dev)
- [Guides UCP de Google Merchant Center](https://developers.google.com/merchant/ucp)
- [SAP News, The Autonomous CX Revolution Elevated by Google](https://news.sap.com/2026/06/autonomous-cx-revolution-elevated-by-google/), juin 2026
