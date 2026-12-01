---
title: "Du headless au commerce agentique : UCP comme suite naturelle"
description: "Les agents IA commencent à passer commande. Comment un marchand headless, par exemple sur SAP Commerce Cloud, peut s'ouvrir à eux avec UCP, un adaptateur et la bonne observabilité."
og_image_url: "https://eljoujat.github.io/images/ucp/ucp-vs-api.webp"
lang: FR
---
## Les agents commencent à acheter

Les agents IA ne se contentent plus de recommander des produits : ils passent commande. Les chiffres publiés par [Forter](https://www.forter.com/blog/agentic-transaction-data/) en novembre 2026, sur 60 jours de transactions de son réseau, donnent une première mesure.

Sur ces 60 jours, environ une commande sur 10 000 a été passée par un agent. Le volume est faible, mais il progresse vite : on compte 25 fois plus de commandes d'agents par jour qu'au premier semestre 2026. Sur 30 jours, 60 % des marchands du réseau ont reçu au moins une commande d'agent, et 9 % en ont reçu plus de 100. Le panier moyen atteint 227 $ pour un agent, contre 133 $ pour un humain.

Le trafic se concentre déjà sur quelques agents : Muse en porte 49 %, l'agent de ChatGPT 22 %, Grok 14 % et Instinct 9 %.

L'autre face du sujet, c'est l'échec. Une étude Visa citée par Forter mesure un taux de réussite moyen de 57,2 % sur 15 parcours d'achat. Forter observe aussi qu'un checkout en headless prend 5 à 10 secondes, contre 5 à 10 minutes quand l'agent pilote un navigateur comme un humain.

Pour un marchand, l'enjeu est donc double. Bloquer les agents, c'est refuser des clients qui s'en servent pour acheter. Les laisser se débrouiller dans le front, c'est accepter qu'une commande sur deux n'aboutisse pas. La vraie question devient : par quelle porte les faire entrer ?

Une précision sur la source : Forter vend des solutions anti-fraude et de paiement. Ses chiffres décrivent son réseau et donnent une tendance, pas une mesure du marché.

## Ce dont un agent a besoin pour acheter

Un agent a besoin de trois choses : savoir ce que la boutique sait faire, le faire sans passer par l'écran, et payer de façon sûre. Et il lui faut cela de la même manière chez tous les marchands. C'est le rôle d'un standard.

### La force d'un standard

Sans standard, chaque agent doit être branché à chaque boutique, avec une intégration sur mesure à chaque fois : n agents multipliés par m marchands. Un standard remplace cette multiplication par une addition. Le marchand publie son contrat une fois, et tous les agents compatibles savent le lire.

C'est ce qui a fait la réussite du web avec HTTP, de la délégation d'accès avec OAuth, ou plus récemment de la connexion des modèles à des outils avec MCP. Un standard ouvert apporte trois bénéfices concrets : moins de dépendance à un fournisseur ou à une plateforme d'agents, un écosystème d'outils que personne n'a à réécrire, et des mécanismes de sécurité éprouvés qu'on ne réinvente pas à chaque projet.

C'est exactement le périmètre d'[UCP](https://ucp.dev), le Universal Commerce Protocol lancé par Google et Shopify en janvier 2026. Il ne part pas de zéro : il s'appuie sur des standards existants (REST, JSON-RPC, OAuth 2.0, MCP, A2A et AP2 pour le paiement) et repose sur quelques briques simples :

- Un profil publié par le marchand à une adresse connue, `/.well-known/ucp`. L'agent le lit pour découvrir ce que la boutique propose.
- Des capabilities standard : recherche dans le catalogue, panier, checkout, suivi de commande. Des extensions ajoutent les remises, la livraison ou la fidélité.
- Une négociation : l'agent et le marchand comparent ce qu'ils savent faire et ne gardent que l'intersection.
- Un paiement par jeton. L'agent ne manipule jamais la carte ; le marchand encaisse via son propre prestataire de paiement.
- Plusieurs transports pour le même contrat : REST, MCP ou A2A.

Un point d'architecture compte beaucoup : le marchand reste « merchant of record ». Il garde ses prix, ses règles, son stock et la relation client. L'agent n'est qu'un nouveau canal qui parle une langue commune.

Autre détail utile : quand l'agent ne peut pas finir seul (validation 3-D Secure, information manquante), le checkout renvoie un lien `continue_url` pour que l'acheteur termine sur le site. Le protocole prévoit donc dès le départ le passage de relais à l'humain.

### Pourquoi UCP, et qu'en est-il d'ACP ?

UCP n'est pas le seul protocole sur ce terrain. L'[Agentic Commerce Protocol (ACP)](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol), maintenu par OpenAI et Stripe, vise le même objectif. J'ai vérifié son état au 1er décembre 2026, et il n'est pas officiellement abandonné : le dépôt n'est pas archivé, la spécification reste en bêta et des contributeurs y ouvrent encore des demandes.

L'activité des mainteneurs a en revanche nettement ralenti. La dernière version de la spécification date d'avril 2026 et le dernier commit de juillet 2026, alors que UCP a publié une version en août et que son dépôt a été modifié début décembre. De plus, la vue d'ensemble de la documentation commerce d'OpenAI met aujourd'hui en avant les flux produits, l'accès du navigateur de ChatGPT, le portefeuille ChatGPT et les plugins MCP, plutôt que le checkout ACP. Je n'ai trouvé aucune annonce officielle d'arrêt : je parle donc de ralentissement, pas d'abandon.

Je choisis de parler d'UCP parce que je pense qu'il a le potentiel d'aller le plus loin dans l'adoption. Les grands acteurs l'ont déjà adopté : Google, qui le déploie dans Merchant Center, et Shopify, qui documente la construction d'agents avec UCP. La liste des co-développeurs publiée sur ucp.dev compte aussi, par exemple, Etsy, Wayfair, Target, Walmart, Salesforce et Stripe. Stripe maintient d'ailleurs ACP et figure dans cette liste : ces protocoles ne s'excluent pas forcément.

## Le headless était la première étape

Le headless a séparé le front du moteur e-commerce. UCP fait le même geste, un cran plus loin : l'API n'est plus lue par un développeur, elle est découverte par un agent.

Il y a quelques années, on a découplé la vitrine du moteur pour servir le site, l'app mobile, les bornes ou les marketplaces avec une seule API. Sur SAP Commerce Cloud, c'est le rôle de l'API OCC. Ce découpage a fait le gros du travail : les règles de prix, de stock et de commande sont déjà accessibles sans écran.

Mais une API headless reste pensée pour un développeur. C'est lui qui lit la documentation, choisit les appels et les enchaîne dans le bon ordre. Le code décide quoi appeler, et envoie la même requête à chaque fois.

Avec un agent, c'est l'appelant qui décide, au fil de la conversation. Il lui faut donc un contrat qu'il peut découvrir seul, et le même d'un marchand à l'autre. C'est ce qu'ajoute UCP : il ne remplace pas l'API headless, il l'expose dans une langue commune.

Autrement dit, un marchand qui a déjà une API headless propre a fait une grande partie du chemin. Il lui reste à traduire.

![Schéma : le même moteur SAP Commerce Cloud appelé par des agents via UCP, et par les canaux classiques via l'API OCC](/images/ucp/ucp-vs-api-animated.gif)

## Deux scénarios d'intégration

Tout dépend de ce que votre plateforme sait déjà faire. On peut distinguer deux cas : une plateforme qui parle déjà UCP, ou une API headless complétée par un adaptateur.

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

## Ce que cette architecture rend possible

Une fois l'adaptateur en place (ou la plateforme native), il ne sert pas seulement aux agents grand public comme Gemini ou ChatGPT. Ce n'est pas un scénario de plus : c'est ce que le standard permet. Vos clients, notamment en B2B, peuvent y brancher leurs propres agents : un agent achats, un agent de réassort, un agent de service client.

Le point d'entrée devient alors unique pour tous les agents, et vos clients branchent leur solution agentique sur votre système e-commerce sans projet d'intégration spécifique. Cela suppose des responsabilités en plus : des quotas et des droits par agent, une file d'attente pour absorber les pics, et une reprise sur erreur qui ne crée jamais de doublon.

![Un seul point d'entrée pour les agents : les agents achats, réassort et service client des clients passent par le même adaptateur UCP](/images/ucp/scenario-3.webp)

Quelques cas d'usage concrets :

**Commandes en masse en B2B.** L'agent passe des centaines de lignes ou de commandes à partir d'un besoin d'achat. L'architecture doit alors garantir des quotas par client, une file d'attente et le respect des prix contractuels.

**Retries automatiques.** L'agent relance une commande après une erreur réseau ou un timeout. Les clés d'idempotence assurent que la même demande ne crée jamais deux commandes.

**Réassort.** L'agent recommande une commande quand le stock du client passe sous un seuil. Chaque agent a des droits limités et un plafond de montant, avec une validation humaine au-delà.

**Self-service pour agents.** L'agent suit une commande, demande un retour ou récupère une facture, sans passer par le service client. Cela repose sur une capability de commande et sur des webhooks.

**Questions avant achat.** L'agent interroge les conditions de livraison ou de retour. Une capability de questions-réponses, alimentée par les pages de politique du site, lui répond.

Le point commun de ces cas, c'est la robustesse. Un humain qui voit une erreur réessaie une fois ; un agent peut réessayer cent fois en une minute. L'idempotence, les quotas et la reprise sur erreur ne sont plus des détails techniques : ce sont des conditions pour ouvrir la porte en confiance.

## L'observabilité, le point qu'on oublie

Un agent ne se plaint pas : il abandonne. Sans observabilité dédiée, un parcours agent qui échoue ne laisse presque aucune trace exploitable.

Trois choses me semblent indispensables :

- Savoir qui appelle. Chaque requête doit porter l'identité de l'agent et, quand c'est possible, celle de l'utilisateur pour qui il agit. UCP prévoit pour cela un profil d'agent et des messages signés.
- Suivre le parcours de bout en bout. Un même identifiant de trace doit relier l'appel de l'agent, l'adaptateur, l'API headless et le traitement de commande jusqu'à l'ERP. Sur SAP Commerce Cloud, c'est un vrai sujet : le traitement de commande est asynchrone, et la trace se coupe facilement entre deux étapes. Il faut donc propager l'identifiant explicitement, par exemple dans un attribut de la commande.
- Mesurer le bon indicateur. Forter le rappelle : le taux d'autorisation bancaire ne compte que les agents arrivés jusqu'au paiement. L'indicateur utile, c'est le taux de complétion par agent : combien de checkouts créés finissent en commande, et où les autres s'arrêtent.

Enfin, il faut surveiller les comportements anormaux. Toujours selon Forter, la part des tentatives de fraude automatisées a doublé en deux mois, avec un cas où des centaines de « clients » venaient en réalité de quelques dizaines d'appareils. Un pic soudain de commandes d'un même agent, ou une boucle de retries, doit déclencher une alerte.

## En résumé

Le headless vous a rendu multicanal. UCP peut vous rendre accessible aux agents, et un adaptateur suffit souvent pour faire le pont.

Si votre plateforme expose déjà une API headless propre, vous avez fait une grande partie du chemin. Le reste tient en quatre chantiers : choisir les capabilities à exposer, construire un adaptateur qui traduit sans décider, sécuriser les appels répétés, et rendre chaque parcours agent visible de bout en bout.

## Sources

- [Forter, What Agentic Transaction Data Says About How Muse, Instinct, and Grok Shop](https://www.forter.com/blog/agentic-transaction-data/), novembre 2026
- [Spécification UCP](https://ucp.dev)
- [Agentic Commerce Protocol (ACP), dépôt GitHub](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol), état consulté le 1er décembre 2026
- [Documentation commerce d'OpenAI](https://developers.openai.com/commerce)
- [Shopify, construire avec UCP](https://shopify.dev/docs/agents)
- [Guides UCP de Google Merchant Center](https://developers.google.com/merchant/ucp)
- [SAP News, The Autonomous CX Revolution Elevated by Google](https://news.sap.com/2026/06/autonomous-cx-revolution-elevated-by-google/), juin 2026
