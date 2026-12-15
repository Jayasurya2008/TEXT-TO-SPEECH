\# 🔊 Text-to-Speech Application



A full-stack Text-to-Speech application built using \*\*Java Spring Boot\*\* and \*\*React\*\*. It allows users to convert written text into spoken audio using the browser's built-in Speech Synthesis API.



\## 🚀 Features



\- Convert text into speech.

\- Support for multiple languages.

\- Voice selection based on available browser voices.

\- Adjustable speech speed.

\- Play, pause, resume, and stop controls.

\- Input validation.

\- Character counter with a 5,000-character limit.

\- Backend API integration.

\- Responsive user interface.

\- Purple and Lavender UI theme.



\## 🛠️ Technologies Used



\### Frontend

\- React.js

\- Vite

\- JavaScript

\- HTML5

\- CSS3

\- Web Speech API



\### Backend

\- Java

\- Spring Boot

\- Maven

\- REST API



\## 📁 Project Structure



```text

TEXT-TO-SPEECH/

│

├── backend/

│   ├── src/

│   ├── pom.xml

│   └── mvnw.cmd

│

├── frontend/

│   ├── public/

│   ├── src/

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

└── README.md

```



\## ⚙️ Prerequisites



Install the following before running the project:



\- Java JDK

\- Node.js and npm

\- Git



\## 💻 Installation and Setup



\### 1. Clone the Repository



```bash

git clone https://github.com/Jayasurya2008/TEXT-TO-SPEECH.git

```



```bash

cd TEXT-TO-SPEECH

```



\### 2. Run the Backend



Open a terminal:



```powershell

cd backend

.\\mvnw.cmd spring-boot:run

```



Backend runs at:



`http://localhost:8080`



\### 3. Run the Frontend



Open another terminal:



```powershell

cd frontend

npm install

npm run dev

```



Open the local URL displayed in the terminal, usually:



`http://localhost:5173`



\## 🔗 API Documentation



\### Text-to-Speech API



\*\*Endpoint:\*\*



`POST /api/tts`



\*\*Base URL:\*\*



`http://localhost:8080`



\*\*Example Request:\*\*



```json

{

&#x20; "text": "Hello, welcome to my application!",

&#x20; "language": "en-US",

&#x20; "voice": "Microsoft David"

}

```



\*\*Example Response:\*\*



```json

{

&#x20; "status": "success",

&#x20; "message": "Text-to-Speech request received successfully!",

&#x20; "language": "en-US",

&#x20; "voice": "Microsoft David"

}

```



\## 🔊 How It Works



1\. The user enters text.

2\. The user selects a language and available voice.

3\. The frontend sends the request to the Spring Boot backend.

4\. The backend validates the input and returns a response.

5\. The browser's Web Speech API handles the actual speech playback.



\*\*Note:\*\* Actual speech generation and playback happen in the browser using the Web Speech API. The Java backend handles request validation and response processing.



\## 👨‍💻 Developer



\*\*Jayasurya\*\*



\## 📌 Repository



\[GitHub - TEXT-TO-SPEECH](https://github.com/Jayasurya2008/TEXT-TO-SPEECH)



\---



⭐ If you find this project useful, consider giving it a star!

