import type {ReactiveController, ReactiveControllerHost} from "lit";

export interface Flashcard {
    choices: string[];
    correctIndex: number;
    question: string;
}

export class FlashcardController implements ReactiveController {
    flashcards: Flashcard[] = [];

    private host: ReactiveControllerHost;

    constructor(host: ReactiveControllerHost) {
        this.host = host;
        host.addController(this);
    }

    async hostConnected() {
        this.flashcards = await fetchFlashcards();
        this.host.requestUpdate();
    }
}

export async function fetchFlashcards() {
    return fetch("https://fh-salzburg-3e27a-default-rtdb.europe-west1.firebasedatabase.app/flashcards.json")
        .then((res) => res.json())
        .then((data) => {
            let flashcards: Flashcard[];
            flashcards = data;
            return flashcards;
        });
}
