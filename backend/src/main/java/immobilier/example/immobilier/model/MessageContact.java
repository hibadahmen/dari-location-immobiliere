package immobilier.example.immobilier.model;

import jakarta.persistence.*;

@Entity
@Table(name = "message_contact")
public class MessageContact {

    public enum Type {
        MESSAGE, RECLAMATION
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Type type;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(nullable = false, length = 150)
    private String sujet;

    @Column(nullable = false, length = 4000)
    private String message;

    protected MessageContact() {
    }

    public MessageContact(Type type, String nom, String email,
                          String sujet, String message) {
        this.type = type;
        this.nom = nom;
        this.email = email;
        this.sujet = sujet;
        this.message = message;
    }
}