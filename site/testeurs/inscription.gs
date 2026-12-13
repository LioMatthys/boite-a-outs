/**
 * Inscription des testeurs Tribukit (Google Apps Script, déployé en application Web).
 *
 * N'EST PLUS UTILISÉ : la Play Console refuse le groupe Workspace testeurs@tribukit.com, car un
 * compte développeur personnel n'accepte que les groupes @googlegroups.com. La page testeurs envoie
 * maintenant vers ce groupe-là. Gardé au cas où un compte développeur d'organisation le permettrait
 * (docs/play-store.md, section 6 bis).
 *
 * La page site/testeurs/index.html envoie ici le jeton « Se connecter avec Google »
 * du testeur. Le script vérifie ce jeton auprès de Google, puis ajoute l'adresse au
 * groupe Google Workspace déclaré comme liste de testeurs dans la Play Console.
 * Le testeur ne voit jamais la page Google Groups.
 *
 * Mise en place : docs/play-store.md, section « Page d'inscription des testeurs ».
 * En bref, avec le compte administrateur du Workspace :
 * - Éditeur › Services › ajouter « Admin SDK API » (identifiant AdminDirectory) ;
 * - lancer une fois verifierGroupe() depuis l'éditeur pour autoriser le script ;
 * - Déployer › Nouveau déploiement › Application Web :
 *   exécuter en tant que « Moi », accès « Tout le monde ».
 */

/** ID client OAuth « Application Web » (Google Cloud › Google Auth Platform › Clients). */
const CLIENT_ID = '86725115547-aqdlab5r7k34f9pgevrnflf7hgg4ruqm.apps.googleusercontent.com';
/** Groupe Workspace déclaré dans la Play Console (test fermé › Testeurs). */
const GROUP = 'testeurs@tribukit.com';

const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

function doPost(e) {
  let result;
  try {
    const body = JSON.parse(e.postData.contents);
    const email = verifyCredential(body.credential);
    addToGroup(email);
    result = { ok: true, email: email };
  } catch (err) {
    result = { ok: false, error: err.code || 'inconnu' };
    if (!err.code) console.error(err);
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/** Permet de vérifier dans un navigateur que le déploiement répond. */
function doGet() {
  return ContentService.createTextOutput('ok');
}

/** Vérifie le jeton (signature, expiration, destinataire) et renvoie l'adresse du compte. */
function verifyCredential(credential) {
  if (typeof credential !== 'string' || credential.length > 4096) throw fail('jeton');
  const res = UrlFetchApp.fetch(
    'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential),
    { muteHttpExceptions: true },
  );
  if (res.getResponseCode() !== 200) throw fail('jeton');
  const info = JSON.parse(res.getContentText());
  if (info.aud !== CLIENT_ID || ISSUERS.indexOf(info.iss) < 0) throw fail('jeton');
  if (String(info.email_verified) !== 'true' || !info.email) throw fail('compte');
  return String(info.email).toLowerCase();
}

/** Ajoute l'adresse au groupe. Un testeur déjà inscrit n'est pas une erreur. */
function addToGroup(email) {
  try {
    AdminDirectory.Members.insert({ email: email, role: 'MEMBER' }, GROUP);
  } catch (err) {
    if (/already exists|duplicate/i.test(String(err && err.message))) return;
    console.error(err);
    throw fail('groupe');
  }
}

function fail(code) {
  const err = new Error(code);
  err.code = code;
  return err;
}

/** À lancer une fois depuis l'éditeur : autorise le script et vérifie l'accès au groupe. */
function verifierGroupe() {
  const group = AdminDirectory.Groups.get(GROUP);
  console.log('Groupe trouvé : ' + group.email + ' (' + group.directMembersCount + ' membres)');
}
