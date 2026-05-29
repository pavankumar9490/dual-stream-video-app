const socket =
new WebSocket("ws://localhost:9090/signal");

/*
====================================
VIDEOS
====================================
*/

const webcamVideo =
document.getElementById("webcamHostVideo");

const screenVideo =
document.getElementById("screenHostVideo");

/*
====================================
STATUS
====================================
*/

const webcamStatus =
document.getElementById("webcamStatus");

const screenStatus =
document.getElementById("screenStatus");

/*
====================================
PEERS
====================================
*/

let webcamPeer;
let screenPeer;

/*
====================================
SOCKET CONNECT
====================================
*/

socket.onopen = () => {

    console.log("Host Connected");
};

/*
====================================
SOCKET MESSAGE
====================================
*/

socket.onmessage =
async (event) => {

    const data =
    JSON.parse(event.data);

    console.log("HOST RECEIVED:", data);

    /*
    ====================================
    WEBCAM OFFER
    ====================================
    */

    if (
        data.type ===
        "webcam-offer"
    ) {

        console.log(
            "WEBCAM OFFER RECEIVED"
        );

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
        ====================================
        RECEIVE WEBCAM
        ====================================
        */

        webcamPeer.ontrack =
        async (event) => {

            console.log(
                "WEBCAM TRACK RECEIVED"
            );

            webcamVideo.srcObject =
            event.streams[0];

            webcamVideo.onloadedmetadata =
            async () => {

                await webcamVideo.play();

                console.log(
                    "WEBCAM PLAYING"
                );
            };

            webcamStatus.innerText =
            "Receiving Webcam Feed";
        };

        /*
        ====================================
        ICE
        ====================================
        */

        webcamPeer.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.send(JSON.stringify({

                    type:
                    "webcam-candidate",

                    candidate:
                    event.candidate
                }));
            }
        };

        /*
        ====================================
        SET REMOTE
        ====================================
        */

        await webcamPeer
        .setRemoteDescription(

            new RTCSessionDescription(
                data.offer
            )
        );

        /*
        ====================================
        ANSWER
        ====================================
        */

        const answer =
        await webcamPeer
        .createAnswer();

        await webcamPeer
        .setLocalDescription(
            answer
        );

        socket.send(JSON.stringify({

            type:
            "webcam-answer",

            answer:
            answer
        }));
    }

    /*
    ====================================
    SCREEN OFFER
    ====================================
    */

    if (
        data.type ===
        "screen-offer"
    ) {

        console.log(
            "SCREEN OFFER RECEIVED"
        );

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
        ====================================
        RECEIVE SCREEN
        ====================================
        */

        screenPeer.ontrack =
        async (event) => {

            console.log(
                "SCREEN TRACK RECEIVED"
            );

            screenVideo.srcObject =
            event.streams[0];

            screenVideo.onloadedmetadata =
            async () => {

                await screenVideo.play();

                console.log(
                    "SCREEN PLAYING"
                );
            };

            screenStatus.innerText =
            "Receiving Screen Feed";
        };

        /*
        ====================================
        ICE
        ====================================
        */

        screenPeer.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.send(JSON.stringify({

                    type:
                    "screen-candidate",

                    candidate:
                    event.candidate
                }));
            }
        };

        /*
        ====================================
        SET REMOTE
        ====================================
        */

        await screenPeer
        .setRemoteDescription(

            new RTCSessionDescription(
                data.offer
            )
        );

        /*
        ====================================
        ANSWER
        ====================================
        */

        const answer =
        await screenPeer
        .createAnswer();

        await screenPeer
        .setLocalDescription(
            answer
        );

        socket.send(JSON.stringify({

            type:
            "screen-answer",

            answer:
            answer
        }));
    }

    /*
    ====================================
    WEBCAM ICE
    ====================================
    */

    if (
        data.type ===
        "webcam-candidate"
        &&
        webcamPeer
    ) {

        await webcamPeer
        .addIceCandidate(

            new RTCIceCandidate(
                data.candidate
            )
        );
    }

    /*
    ====================================
    SCREEN ICE
    ====================================
    */

    if (
        data.type ===
        "screen-candidate"
        &&
        screenPeer
    ) {

        await screenPeer
        .addIceCandidate(

            new RTCIceCandidate(
                data.candidate
            )
        );
    }
};