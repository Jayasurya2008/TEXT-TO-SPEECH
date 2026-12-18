package text_to_speech;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://text-to-speech-brown-seven.vercel.app"
})public class TtsController {


@PostMapping("/tts")
public Map<String, Object> generateSpeech(
        @jakarta.validation.Valid @RequestBody TtsRequest request) {
        return Map.of(
            "status", "success",
            "message", "Text-to-Speech request received successfully!",
            "text", request.getText(),
            "language", request.getLanguage(),
            "voice", request.getVoice()
        );
    }
}