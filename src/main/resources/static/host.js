const socket =
new WebSocket("ws://localhost:9090/signal");

/*
    HOST VIDEOS
*/

const webcamVideo =
document.getElementById("webcamHostVideo");

const screenVideo =
document.getElementById("screenHostVideo");

/*
    STATUS TEXT
*/

const webcamStatus =
document.getElementById("webcamStatus");

const screenStatus =
document.getElementById("screenStatus");

/*
    PEERS
*/

let webcamPeer;
let screenPeer;

/*
    SOCKET CONNECT
*/

socket.onopen = () => {

    console.log("Host Connected");

    webcamStatus.innerText =
    "Waiting for webcam stream...";

    screenStatus.innerText =
    "Waiting for screen stream...";
};

/*
    SOCKET MESSAGE
*/

socket.onmessage = async (event) => {

    const data =
    JSON.parse(event.data);

    console.log("Host Received:", data);

    /*
        =========================
        WEBCAM OFFER
        =========================
    */

    if (data.type === "webcam-offer") {

        webcamPeer =
        new RTCPeerConnection({

            iceServers: [
                {
                    urls:
                    "stun:stun.l.google.com:19302"
                }
            ]
        });

        /*
            RECEIVE TRACK
        */

        webcamPeer.ontrack = (event) => {

            console.log("Webcam Track Received");

            webcamVideo.srcObject =
            event.streams[0];

            webcamStatus.innerText =
            "Receiving Webcam Feed";
        };

        /*
            SEND ICE
        */

        webcamPeer.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.send(JSON.stringify({

                    type: "webcam-candidate",

                    candidate:
                    event.candidate
                }));
            }
        };

        /*
            REMOTE DESCRIPTION
        */

        await webcamPeer.setRemoteDescription(

            new RTCSessionDescription(
                data.offer
            )
        );

        /*
            CREATE ANSWER
        */

        const answer =
        await webcamPeer.createAnswer();

        await webcamPeer
        .setLocalDescription(answer);

        socket.send(JSON.stringify({

            type: "webcam-answer",

            answer: answer
        }));
    }

    /*
        =========================
        SCREEN OFFER
        =========================
    */

    if (data.type === "screen-offer") {

        screenPeer =
        new RTCPeerConnection({

            iceServers: [
                {
                    urls:
                    "stun:stun.l.google.com:19302"
                }
            ]
        });

        /*
            RECEIVE SCREEN TRACK
        */

        screenPeer.ontrack = (event) => {

            console.log("Screen Track Received");

            screenVideo.srcObject =
            event.streams[0];

            screenStatus.innerText =
            "Receiving Screen Feed";

            /*
                IMPORTANT
            */

            screenVideo.play();
        };

        /*
            SEND ICE
        */

        screenPeer.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.send(JSON.stringify({

                    type: "screen-candidate",

                    candidate:
                    event.candidate
                }));
            }
        };

        /*
            SET OFFER
        */

        await screenPeer.setRemoteDescription(

            new RTCSessionDescription(
                data.offer
            )
        );

        /*
            CREATE ANSWER
        */

        const answer =
        await screenPeer.createAnswer();

        await screenPeer
        .setLocalDescription(answer);

        socket.send(JSON.stringify({

            type: "screen-answer",

            answer: answer
        }));
    }

    /*
        =========================
        WEBCAM ICE
        =========================
    */

    if (
        data.type === "webcam-candidate"
        &&
        webcamPeer
    ) {

        await webcamPeer.addIceCandidate(

            new RTCIceCandidate(
                data.candidate
            )
        );
    }

    /*
        =========================
        SCREEN ICE
        =========================
    */

    if (
        data.type === "screen-candidate"
        &&
        screenPeer
    ) {

        await screenPeer.addIceCandidate(

            new RTCIceCandidate(
                data.candidate
            )
        );
    }
};