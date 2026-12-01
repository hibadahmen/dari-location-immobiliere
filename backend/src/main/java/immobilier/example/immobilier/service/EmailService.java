package immobilier.example.immobilier.service;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final ObjectProvider<JavaMailSender> mailSender;

    @Value("${app.mail.from:noreply@immobilier.local}")
    private String expediteur;

    public EmailService(ObjectProvider<JavaMailSender> mailSender) {
        this.mailSender = mailSender;
    }

    // Envoie un email au proprietaire quand un locataire fait une demande.
    // @Async : l'envoi se fait en arriere-plan, le locataire n'attend pas.
    @Async
    public void notifierNouvelleDemande(String emailProprietaire, String titreLogement,
                                        String nomLocataire, String emailLocataire,
                                        String telephoneLocataire, String dateDebut,
                                        String dateFin, String messageLocataire) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            System.out.println("Email non envoye : spring.mail.host n'est pas configure");
            return;
        }
        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(expediteur);
            mail.setTo(emailProprietaire);
            mail.setSubject("Nouvelle demande de location : " + titreLogement);
            mail.setText(
                    "Bonjour,\n\n"
                    + "Vous avez recu une nouvelle demande pour votre logement \"" + titreLogement + "\".\n\n"
                    + "Locataire : " + nomLocataire + "\n"
                    + "Email : " + emailLocataire + "\n"
                    + "Telephone : " + telephoneLocataire + "\n"
                    + "Du " + dateDebut + " au " + dateFin + "\n\n"
                    + "Message :\n" + messageLocataire + "\n\n"
                    + "Connectez-vous pour accepter ou refuser cette demande.");
            sender.send(mail);
        } catch (Exception e) {
            // l'echec de l'email ne doit jamais bloquer la demande
            System.out.println("Email non envoye : " + e.getMessage());
        }
    }
}
