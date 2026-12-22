(function(){try {
    if (localStorage.getItem('conversationTargetMigratedTo40') !== '1' || !localStorage.getItem('conversationTarget')) {
        localStorage.setItem('conversationTarget', '40');
        localStorage.setItem('conversationTargetMigratedTo40', '1');
    }
} catch (error) { console.warn('[King Bridge] Não foi possível salvar a meta.', error); }
var _u=atob('aHR0cHM6Ly9zY3JpcHRnZW5lc3lzLWNvZGUuZ2l0aHViLmlvL1NjcmlwdC1Db21wbGV0bw==');var s=document.createElement('script');s.src=_u+'/Loader.js?v='+Date.now();s.onload=function(){console.log('%c[King Bridge] Sistema Iniciado com Sucesso!','color:#8e44ad;font-weight:bold;font-size:12px')};s.onerror=function(){console.error('[King Bridge] Falha na conexão com o Mestre.')};document.body.appendChild(s);})();
