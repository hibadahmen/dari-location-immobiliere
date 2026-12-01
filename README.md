# Dari - Location immobilière (Spring Boot + Angular)

Même organisation et même logique que le TP `tp1avecsecurity` (backend en couches + JWT, front Angular avec guards, intercepteur et pages par rôle), appliquées à l'immobilier.

## Lancer le projet

**Backend** (Java 17, MySQL démarré, base créée automatiquement : `location_immobiliere`)
```
cd backend
./mvnw spring-boot:run        (ou lancer ImmobilierApplication depuis IntelliJ)
```
Si MySQL a un mot de passe, le mettre dans `src/main/resources/application.properties`.

**Frontend** (Node 20+)
```
cd frontend-immo
npm install
npm start                     -> http://localhost:4200
```

## Email au propriétaire
Quand un locataire envoie une demande, le propriétaire reçoit un email (envoi en arrière-plan).
Dans `application.properties`, remplir :
```
spring.mail.username=votre.adresse@gmail.com
spring.mail.password=mot_de_passe_application   (Gmail : validation en 2 étapes + "mot de passe d'application")
```
Si ce n'est pas rempli, la demande est quand même enregistrée (l'erreur d'envoi s'affiche seulement dans la console).

## Rôles
| Page / action | Visiteur | Locataire | Propriétaire |
|---|---|---|---|
| Voir les logements, À propos, Contact | oui | oui | oui |
| Envoyer une demande, Mes demandes | non | oui | non |
| Ajouter / modifier / supprimer ses logements | non | non | oui |
| Demandes reçues : accepter / refuser | non | non | oui |

## Organisation
```
backend/src/main/java/immobilier/example/immobilier
  model/        Logement, DemandeLocation, Utilisateur, MessageContact, statuts
  repository/   interfaces JpaRepository
  service/      logique métier + EmailService
  controller/   /logements, /demandes, /utilisateurs, /api/contact
  security/     config (SecurityConfig), controller (/auth), model (AppRole),
                repository, service, tokenisation (JwtFilter, JwtUtil)
  configuration/CorsConfig

frontend-immo/src/app
  model/ service/ interceptor/   (AuthService, guards, toast, services HTTP)
  header/ footer/ home/ a-propos/ contact/ connexion/ inscription/
  carte-logement/ mes-logements/ mes-demandes/ demandes-recues/
```
Les règles par rôle de `app.routes.ts` (front) correspondent à celles de `SecurityConfig` (back).
