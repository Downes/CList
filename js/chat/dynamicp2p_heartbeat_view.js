function createP2pHeartbeatView() {
    return {
        expired(reason) {
            if(reason==='lease-expired'){
                showErrorModal('Your discussion is no longer listed. Leave and rejoin to restore directory access.', {title:'Discussion listing expired'});
                return;
            }
            console.warn('Heartbeat: session expired — discussion may expire soon.');
            showErrorModal('Your session has expired. Log in again to keep the discussion alive.', { title: 'Session expired' });
        },
        error(error) {
            console.error('Heartbeat failed — discussion may expire if this continues:', error);
            appendMessage('Chat heartbeat failed. The discussion may expire.', false, true);
        }
    };
}
