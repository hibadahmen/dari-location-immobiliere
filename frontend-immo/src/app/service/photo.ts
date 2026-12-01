// Lit une image choisie par l'utilisateur, la reduit (max 900 px) et la
// retourne en base64 (data URL) pour la sauvegarder avec le logement.
export function lirePhoto(fichier: File, tailleMax = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onerror = () => reject(new Error('Lecture impossible'));
    lecteur.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Image invalide'));
      image.onload = () => {
        const echelle = Math.min(1, tailleMax / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * echelle);
        canvas.height = Math.round(image.height * echelle);
        const contexte = canvas.getContext('2d');
        if (!contexte) {
          reject(new Error('Canvas indisponible'));
          return;
        }
        contexte.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      image.src = lecteur.result as string;
    };
    lecteur.readAsDataURL(fichier);
  });
}
