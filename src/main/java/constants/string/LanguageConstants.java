package constants.string;

import client.Character;

/**
 * @author Drago (Dragohe4rt)
 */
public class LanguageConstants {

    enum Language {
        LANG_PRT(0),
        LANG_ESP(1),
        LANG_ENG(2);

        int lang;

        Language(int lang) {
            this.lang = lang;
        }

        private int getValue() {
            return this.lang;
        }

    }

    public static String[] CPQError = new String[3];
    public static String[] CPQFindError = new String[3];
    public static String[] CPQPickRoom = new String[3];
    public static String[] CPQExtendTime = new String[3];
    public static String[] CPQChallengeRoomAnswer = new String[3];
    public static String[] CPQChallengeRoomSent = new String[3];
    public static String[] CPQChallengeRoomDenied = new String[3];

    static {
        int lang;

        lang = Language.LANG_PRT.getValue();
        LanguageConstants.CPQExtendTime[lang] = "O tempo foi estendido.";
        LanguageConstants.CPQError[lang] = "Ocorreu um problema. Favor recriar a sala.";
        LanguageConstants.CPQPickRoom[lang] = "Inscreva-se no Festival de Monstros!\r\n";
        LanguageConstants.CPQChallengeRoomAnswer[lang] = "O grupo esta respondendo um desafio no momento.";
        LanguageConstants.CPQChallengeRoomSent[lang] = "Um desafio foi enviado para o grupo na sala. Aguarde um momento.";
        LanguageConstants.CPQChallengeRoomDenied[lang] = "O grupo na sala cancelou seu desafio.";
        LanguageConstants.CPQFindError[lang] = "Nao foi possivel encontrar um grupo nesta sala.\r\nProvavelmente o grupo foi desfeito dentro da sala!";

        lang = Language.LANG_ESP.getValue();
        LanguageConstants.CPQExtendTime[lang] = "El tiempo se ha ampliado.";
        LanguageConstants.CPQPickRoom[lang] = "!Inscribete en el Festival de Monstruos!\r\n";
        LanguageConstants.CPQError[lang] = "Se ha producido un problema. Por favor, volver a crear una sala.";
        LanguageConstants.CPQChallengeRoomAnswer[lang] = "El grupo esta respondiendo un desafio en el momento.";
        LanguageConstants.CPQChallengeRoomSent[lang] = "Un desafio fue enviado al grupo en la sala. Espera un momento.";
        LanguageConstants.CPQChallengeRoomDenied[lang] = "El grupo en la sala cancelo su desafio.";
        LanguageConstants.CPQFindError[lang] = "No se pudo encontrar un grupo en esta sala.\r\nProbablemente el grupo fue deshecho dentro de la sala!";

        lang = Language.LANG_ENG.getValue();
        LanguageConstants.CPQExtendTime[lang] = "Because the carnival ended in a draw, there will be a 2 minute overtime.";
        LanguageConstants.CPQError[lang] = "Unable to enter due to the party being changed.";
        LanguageConstants.CPQPickRoom[lang] = "Sign up for Monster Carnival!\r\n";
        LanguageConstants.CPQChallengeRoomAnswer[lang] = "The Carnival Field you've selected is currently accepting applications from another party. Please try again later.";
        LanguageConstants.CPQChallengeRoomSent[lang] = "The opposing party is currently deciding whether to face your party or not. Please be aware that you may not be able to enter the Carnival Field if you change your party.";
        LanguageConstants.CPQChallengeRoomDenied[lang] = "The opposing party has declined your invitation.";
        LanguageConstants.CPQFindError[lang] = "We could not find a group in this room.\r\nProbably the group was scrapped inside the room!";


    }

    public static String getMessage(Character chr, String[] message) {
        return message[chr.getLanguage()];
    }
}
