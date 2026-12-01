package immobilier.example.immobilier;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync   // permet d'envoyer les emails sans bloquer la requete
public class ImmobilierApplication {

	public static void main(String[] args) {
		SpringApplication.run(ImmobilierApplication.class, args);
	}

}
