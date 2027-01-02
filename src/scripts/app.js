const initDomainName = `${window.location.origin}`;
const prefix = 'https://';
const domainName = initDomainName && initDomainName.indexOf(prefix) != -1  ? initDomainName.substring(prefix.length) : 'slate.makelabs.in';
// default portal is 'slate.makelabs.in';

const urlOnboarding = 'https://cep-api-gw-7k5bxais.an.gateway.dev/labsOnboarding';
const urlSendMail = 'https://cep-api-gw-7k5bxais.an.gateway.dev/sendEmail';
const urlVMSession = 'https://cep-api-gw-7k5bxais.an.gateway.dev/labsSession';

const k8sConfig = {
    CLUSTER_NAME: "c8-labs-sravana-ap-21",
    REGION: "asia-south2",
    PROJECT_ID: "c8-labs"
};

const MSG_CF_VERIFY = 'Please complete the Cloudflare verification before continuing.';

const header = document.createElement('header');
header.innerHTML = `
`;

const footer = document.createElement('footer');
footer.innerHTML = `
    <p>
    <small>
        &copy; 2025 MakeLabs.in All rights reserved.
        &nbsp;&nbsp;•&nbsp;&nbsp;
        <a href="${initDomainName}">Home</a>
        &nbsp;&nbsp;•&nbsp;&nbsp;
        For any query or feedback, write to <code>contact@makelabs.in</code>
    </small>
    <small>
        &nbsp;&nbsp;•&nbsp;&nbsp;<a href="${initDomainName}#about">Usage Policy, Educational Use & Acknowledgements</a>
        &nbsp;&nbsp;•&nbsp;&nbsp;
        <a target="_blank" href="https://www.makelabs.in/privacy">Privacy Policy</a>
    </small>
    </p>
`;

document.body.appendChild(header);
document.body.appendChild(footer);


function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}

// Apache Guacamole session URL. Lets load main content part of HTML with the session URL / vm gui rendering.
const loadVMSession = (sessionUrl) => {

    const mainContent = document.getElementById('main-content');
    let parsedUrl;

    try {
        parsedUrl = new URL(sessionUrl);
    } catch {
        showNote('Invalid VM session URL.', 9000);
        return false;
    }

    if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== 'slate-access.makelabs.in') {
        showNote('Untrusted VM session URL.', 9000);
        return false;
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'vm-session';
    iframe.title = 'Slate VM Session';
    iframe.src = parsedUrl.href;
    iframe.style.width = '100%';
    iframe.style.border = '0';
    iframe.style.display = 'block';
    iframe.style.minHeight = '480px';
    iframe.allow = 'fullscreen; clipboard-read; clipboard-write';
    iframe.tabIndex = 0;

    mainContent.replaceChildren(iframe);

    iframe.addEventListener('load', () => {
        iframe.focus();
    });

    mainContent.addEventListener('click', () => {
        iframe.focus();
    }, { once: true });
    requestAnimationFrame(() => iframe.focus());

    if (window.vmSessionResizeHandler) {
        window.removeEventListener('resize', window.vmSessionResizeHandler);
        window.visualViewport?.removeEventListener('resize', window.vmSessionResizeHandler);
    }

    window.vmSessionResizeHandler = () => {
        const viewport = window.visualViewport;
        const viewportHeight = viewport ? viewport.height : window.innerHeight;
        const viewportTop = viewport ? viewport.offsetTop : 0;
        const availableHeight = viewportHeight - (iframe.getBoundingClientRect().top - viewportTop) - 12;

        iframe.style.height = `${Math.max(480, Math.floor(availableHeight))}px`;
    };

    window.addEventListener('resize', window.vmSessionResizeHandler);
    window.visualViewport?.addEventListener('resize', window.vmSessionResizeHandler);
    requestAnimationFrame(window.vmSessionResizeHandler);
    return true;
};

const loadCoursePart = (part, specificView) => {
    console.log('Domain name is ' + domainName);
    console.log('page # is ' + part);
    console.log('specificView is ' + specificView);
    fetch(`pages/Part${part}.html`)
        .then(response => response.text())
        .then(async (data) => {
            const mainContent = document.getElementById('main-content');
            mainContent.innerHTML = data;

            // After loading, replace variables in code blocks (scoped to loaded content)
            const uNamespaceValue = getQueryParam('ns') || "undefined-namespace";
            const codeElements = mainContent.querySelectorAll('code');
            codeElements.forEach(codeBlock => {
              console.log(codeBlock.textContent);
              codeBlock.textContent = codeBlock.textContent.replace(/{{UNAMESPACE}}/g, uNamespaceValue);
              codeBlock.textContent = codeBlock.textContent.replace(/{{DOMAIN_NAME}}/g, domainName);

              // replace these 3 items as well
              codeBlock.textContent = codeBlock.textContent.replace(/{{CLUSTER_NAME}}/g, k8sConfig.CLUSTER_NAME);
              codeBlock.textContent = codeBlock.textContent.replace(/{{PROJECT_ID}}/g, k8sConfig.PROJECT_ID);
              codeBlock.textContent = codeBlock.textContent.replace(/{{REGION}}/g, k8sConfig.REGION);

              codeBlock.textContent = codeBlock.textContent.replace(/{{TODAY_TIMESTAMP}}/g, new Date().toISOString() );
            });

            registerVideos();
            activateLink(part);

            if (part == 0) {
                participants.sort((a, b) => a.name.localeCompare(b.name));
                renderStudentTable();
                await loadGallery();
                attachGalleryModal();

                attachTogglePlayPause();

                // there are links to visit specific section of this page
                // lets look for it in the href
                const currentPageLink = window.location.href;
                if (!specificView){
                    if ( currentPageLink.indexOf("get-started") >= 0 )
                        specificView = 'get-started';
                    else if ( currentPageLink.indexOf("need-help") >= 0 )
                        specificView = 'need-help';
                    else if ( currentPageLink.indexOf("access-plans") >= 0 )
                        specificView = 'access-plans';
                    else if ( currentPageLink.indexOf("lab-gallery") >= 0 )
                        specificView = 'lab-gallery';
                    else if ( currentPageLink.indexOf("about") >= 0 )
                        specificView = 'about';
                }

                if (specificView){
                    // scroll to element if present
                    const element = document.getElementById(true == specificView ? 'need-help' : specificView);
                            if (element) {
                                element.scrollIntoView({
                                    behavior: 'smooth'
                                });
                            }
                }
            } else if (part == '1a') {
                attachInitOnboardingButton();
                metadataCheck();
            }
            else if (part == 2){
                if (specificView){
                    // scroll to element if present
                    const element = document.getElementById((true == specificView) ? 'page-start' : specificView );
                            if (element) {
                                element.scrollIntoView({
                                    behavior: 'smooth'
                                });
                            }
                }
            }
            // If Part7, fetch and inject the keys
            else if (part == 7) {
                const hasAccess = await checkForAccess(mainContent, part);
                if ( ! hasAccess ){
                    console.error('Access restricted!');
                    return;
                }

                fetch(`https://${domainName}/fetchMyKeys`)
                    .then(resp => resp.text())
                    .then(html => {
                        console.log('Fetched keys:', html);
                        // Insert the fetched HTML into the code block
                        const codeBlock = document.querySelector('#copy-text-7-1 code');
                        if (codeBlock) { 
                            const indexOfToken = html.indexOf(domainName);
                            let token = indexOfToken !== -1 ?  html.substring(indexOfToken + domainName.length) : 'undefined';
                            token = ( token.length < 100 ) ? 'undefined' : token; // basic validation
                            // a valid token has three parts. check for that. if not, then set to undefined
                            const tokenParts = token.split('.');
                            if (tokenParts.length !== 3 || tokenParts.some(part => part.trim().length === 0)) {
                                token = 'undefined';
                            }
                            codeBlock.innerHTML = token.trim();
                        }
                    });
            }
            else if (part == '9a' || part == '9b' || part == '9c' || part == '9d'){
                const hasAccess = await checkForAccess(mainContent, part);
                if ( false && ! hasAccess ){
                    console.error('Access restricted!');
                    return;
                }

                // Check if namespace ends with 'c8-labs' for premium access
                const nsParam = getQueryParam('ns') || ''; 

                // Premium access granted - replace CF_TOKEN placeholders
                const codeElements = mainContent.querySelectorAll('code');
                const accessToken = await getMyAccessToken(false);
                codeElements.forEach(codeBlock => {    
                    if (accessToken){
                        codeBlock.textContent = codeBlock.textContent.replace(/\${CF_TOKEN}/g, accessToken );
                    }
                    else {
                        codeBlock.textContent = codeBlock.textContent.replace(/\$CF_TOKEN/g, "undefined-cf-token" );
                    }
                });
            }
            else if (part == 10) {
                attachshareToLinkedIn();
            }
            else if (part == 11){
                attachSupportMetadataButton(); // copy-text-11-1

                if (specificView){
                    // scroll to element if present
                    const element = document.getElementById((true == specificView) ? 'page-start' : specificView );
                            if (element) {
                                element.scrollIntoView({
                                    behavior: 'smooth'
                                });
                            }
                }
            
            }
            else if (part == 12) {
                attachClearCacheButton();

                if (specificView){
                    // scroll to element if present
                    const element = document.getElementById((true == specificView) ? 'page-start' : specificView );
                            if (element) {
                                element.scrollIntoView({
                                    behavior: 'smooth'
                                });
                            }
                }
            }
            else if (part == 99) {
                const hasAccess = await checkForAccess(mainContent, part);
                if (true && ! hasAccess ){
                    console.error('Access restricted!');
                    return;
                }

                const currentToken = await getMyAccessToken(false);
                const country = getCountryFromAccessJwt(currentToken || 'IN');
                const defaultCurrency = country === 'IN' ? 'INR' : 'USD';

                if (typeof window.showPaymentSummary !== 'function') {
                    const script = document.createElement('script');
                    script.src = 'app-part99.js';
                    script.async = true;
                    script.onload = () => {
                        if (typeof window.showPaymentSummary === 'function') {
                            window.showPaymentSummary(defaultCurrency);
                        }
                    };
                    script.onerror = () => {
                        console.error('Failed to load payment flow script: app-part99.js');
                    };
                    document.body.appendChild(script);

                }

                window.showPaymentSummary(defaultCurrency);

            } // end of part 99

            // Count number of copy-block occurrences within the loaded content
            const copyBlockCount = mainContent.querySelectorAll('.copy-block').length;
            if (copyBlockCount > 0) {
              showNote(`This page has ${copyBlockCount} command-set instruction(s).`, 5000);
            }            

            if (specificView){
                // scroll to element if present
                const element = document.getElementById(specificView);
                        if (element) {
                            element.scrollIntoView({
                                behavior: 'smooth'
                            });
                        }
            }
            
        })
        .catch(error => console.error('Error loading course part:', error));
};

document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', (event) => {
        event.preventDefault();


        // Remove active class from all links
        document.querySelectorAll('nav a').forEach(l => l.classList.remove('nav-active'));

        // Add active class to the clicked link
        event.currentTarget.classList.add('nav-active');

        // Your existing code to load the part
        const partMatch = event.currentTarget.getAttribute('href').match(/Part(\d+[a-zA-Z]*)/);
        if (partMatch) {
            loadCoursePart(partMatch[1], 'page-start');
        } else if (event.currentTarget.getAttribute('href').includes('Part0.html')) {
            loadCoursePart(0, 'welcome');
        }
    });
});

// Load the appropriate course part on page load
window.addEventListener('DOMContentLoaded', async () => {
    const nsParam = getQueryParam('ns');

    if (true) {
        const accessToken = await getMyAccessToken(false);
        const hasAccess = !!accessToken && !!getEmailFromAccessJwt(accessToken);

        const onboardingJson = localStorage.getItem('c8-labs-onboarding');
        if (onboardingJson) {
            // at this step, if ns=value is present in the URL, lets replace it with actual namespace.
            const parsed = JSON.parse(onboardingJson);
            console.log('switching to ', parsed.namespace);
            const url = new URL(window.location.href);
            
            if (nsParam) url.searchParams.delete('ns');

            url.searchParams.set('ns', parsed.namespace);
            window.history.replaceState({}, '', url.toString());
            
            console.log('On refersh - with storage json - load 1a or H0me based on hasAccess: ' + hasAccess);
            hasAccess ? loadCoursePart('1a', 'usage-policy') : loadCoursePart(0, 'welcome');
        } else {
            // there is no json found. so lets see if payment is required for current session
            if (!hasAccess) { 
                loadCoursePart(0); 
                return; 
            }

            const currentToken = await getMyAccessToken(false);
            const email = currentToken ? getEmailFromAccessJwt(currentToken) : 'unknown user';
            // if user has access then lets check payment flag
            const paymentCheckResponse = await fetch('/pay/check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key' : currentToken,
                    'Authorization': 'Bearer ' + currentToken
                }
            });

            if (!paymentCheckResponse.ok) {
                console.log('Check api call failed with status:', paymentCheckResponse.status);
                showNote('Application error occurred. Please try again later.', 10000);
                loadCoursePart(0, 'page-start');
                return;
            }

            let data = await paymentCheckResponse.json();

            if (data.status === 'success' && data.data.paymentFlag === false) {
                console.log('Payment flow not required OR payment record found for user: ' + email);
                loadCoursePart('1a', 'usage-policy');
                return;
            } else if (data.status === 'success' && data.data.paymentFlag === true) {
                console.log('Payment flow is required for user: ' + email);
                loadCoursePart('99', 'page-start');
                return;
            } else {
                console.log('Unexpected response from payment check API:', data);
            }

        }
        return;
    }
});

document.addEventListener('DOMContentLoaded', function() {
    
    // Enhance copyToClipboard to always copy the displayed text
    window.copyToClipboard = function(elementId, messageToShow) {
        const el = document.getElementById(elementId);
        if (!el) return;
        const text = el.innerText || el.textContent;
        navigator.clipboard.writeText(text.trim());
        if (messageToShow) showNote(messageToShow);
        else showNote('Copied to clipboard!');
    }        

    const requestAccessButton = document.getElementById('request-access-btn');
    if (requestAccessButton) {
        requestAccessButton.addEventListener('click', () => {
            const signInUrl = '/signin';
            window.location.href = signInUrl;
        });
    }
});   

window.toggleAnswer = function(toggle) {
    const input = toggle.closest('label') ? toggle : toggle.closest('label')?.querySelector('input[type="checkbox"]');
    const checkbox = input instanceof HTMLInputElement ? input : null;
    const switchLabel = toggle.closest('label')?.querySelector('.switch-label');
    const answer = toggle.closest('.copy-block')?.querySelector('.answer-text');
    if (!checkbox || !answer) return;

    if (checkbox.checked) {
        answer.hidden = false;
        if (switchLabel) switchLabel.textContent = 'Hide Answer';
    } else {
        answer.hidden = true;
        if (switchLabel) switchLabel.textContent = 'Show Answer';
    }
};

function clearCache() {
  showNote('Clearing cache...');
  localStorage.removeItem('c8-labs-onboarding');

  const url = new URL(window.location.href);
  url.searchParams.delete('ns');
  window.history.replaceState({}, '', url.toString());

  window.location.href = '/';

  showNote('Clearing cache...Done!');
}

function shareToLinkedIn(){
    // your portal URL
    const courseUrl = `https://${domainName}`;

    const linkedinUrl =
        "https://www.linkedin.com/sharing/share-offsite/?url=" +
        encodeURIComponent(courseUrl);

    copyToClipboard('copy-text-10-2', 'Post text copied to clipboard. Paste it into LinkedIn.');
    window.open(linkedinUrl, "_blank");
}

function metadataCheck() {

    // pre load metadata if available
    const codeBlock = document.querySelector('#copy-text-1a-1 code');
    if (codeBlock) {
        const onboardingJson = localStorage.getItem('c8-labs-onboarding');
        if (onboardingJson) {
            try {
                const parsed = JSON.parse(onboardingJson);
                codeBlock.textContent = JSON.stringify(parsed, null, 2);
                // disable button initOnboarding as metadata is present
                const initButton = document.getElementById('initOnboarding');
                if (initButton) {
                    initButton.disabled = true;
                    initButton.textContent = 'Onboarding Complete!';
                    initButton.classList.add('disabled');
                    initButton.style.background = 'green';
                    showNote('Onboarding success. Proceed to start a VM session.', 4000);

                    // lets enable Open Session with VM
                    const buttonVMSession = document.getElementById('vmSessionOnboarding');
                    if (!buttonVMSession) return;

                    buttonVMSession.disabled = false;
                    attachvmSessionOnboarding();

                    // shift focus to element "turnstile-container"
                    const turnstileContainer = document.getElementById('turnstile-container');
                    if (turnstileContainer) {
                        turnstileContainer.scrollIntoView({
                            behavior: 'smooth'
                        });
                    }
                }
                const urlParams = new URLSearchParams(window.location.search);
                if (parsed.namespace && 
                  (urlParams.get('ns') === null || urlParams.get('ns') === undefined )) {
                  console.log('Redirect to ns ' + `${window.location.origin}/?ns=${encodeURIComponent(parsed.namespace)}` );
                  window.location.replace(`${window.location.origin}/?ns=${encodeURIComponent(parsed.namespace)}`);
                }
            } catch (parseError) {
                codeBlock.textContent = onboardingJson;
            }
        } else {
            codeBlock.innerHTML = '';
            // lets remove ns from URL if present, as metadata is not available
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('ns') !== null) {
                urlParams.delete('ns');
                const newUrl = `${window.location.origin}${window.location.pathname}?${urlParams.toString()}`;
                window.history.replaceState({}, '', newUrl);
            }
        }
    }  
}

// message: show it as toast to the end user
// duration: 60 seconds default
// type: all are info messages or CLI supporting notation
function showNote(message, duration = 60000, type = "info") {
    let toast = document.getElementById("app-toast");
    let toastMsgSpan;
    
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "app-toast";
            toast.className = "toast";
            toast.innerHTML = `
                <span id="app-toast-message" class="toast-message"></span>
                <button class="toast-close" aria-label="Close">&times;</button>
            `;
            toast.querySelector(".toast-close").addEventListener("click", () => {
                        toast.classList.remove("show");
                    });
            document.body.appendChild(toast);
        }

        toastMsgSpan = document.getElementById("app-toast-message");
        toast.className = `toast ${type}`;

        // Restart animation
        toast.classList.remove("show");
        void toast.offsetWidth;
        toast.classList.add("show");
        toast.classList.add("app-toast-message");

        clearTimeout(toast.hideTimer);

        // show as current step
        if (duration > 5000)
            if (toastMsgSpan) toastMsgSpan.textContent = "Current Step: " + message; else toast.textContent = "Current Step: " + message;
        else    
            if (toastMsgSpan) toastMsgSpan.textContent = message; else toast.textContent = message;

        toast.hideTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, duration);
}

const participants = 
[
  {
    "name": "R Chari",
    "email": "r****************@gmail.com",
    "ns": "c8-labs-hampi"
  },
  {
    "name": "Raghu",
    "email": "r****************@mdpalumni.iimcal.ac.in",
    "ns": "c8-labs-jolt"
  },
  {
    "name": "Raghu HJ",
    "email": "r****************@gmail.com",
    "ns": "c8-labs-kia"
  },
  {
    "name": "Ashwini Mallela",
    "email": "a****************@gmail.com",
    "ns": "c8-labs-41"
  },
  {
    "name": "Kalanithi K",
    "email": "k****************@gmail.com",
    "ns": "c8-labs-42"
  },
  {
    "name": "Vijay Kumar",
    "email": "k****************@gmail.com",
    "ns": "c8-labs-43"
  },
  {
    "name": "Navya Sri",
    "email": "n****************@gmail.com",
    "ns": "c8-labs-44"
  },
  {
    "name": "Rasheeda Shaik",
    "email": "r****************@gmail.com",
    "ns": "c8-labs-45"
  },
  {
    "name": "Venkat Rao",
    "email": "w****************@gmail.com",
    "ns": "c8-labs-46"
  },
  {
    "name": "Sanjay Jain",
    "email": "s****************@gmail.com",
    "ns": "c8-labs-47"
  },
  {
    "name": "slmahavadi",
    "email": "s****************@gmail.com",
    "ns": "c8-labs-48"
  },
  {
    "name": "A Srihari Kiran",
    "email": "a****************@gmail.com",
    "ns": "c8-labs-49"
  },
  {
    "name": "vyassidhi70",
    "email": "v****************@gmail.com",
    "ns": "c8-labs-50"
  },
  {
    "name": "Shrridhar BMS",
    "email": "b****************@gmail.com",
    "ns": "c8-labs-51"
  },
  {
    "name": "ppentakotabc",
    "email": "p****************@gmail.com",
    "ns": "c8-labs-52"
  },
  {
    "name": "Vikas R",
    "email": "v****************@gmail.com",
    "ns": "c8-labs-53"
  },
  {
    "name": "Kushal S",
    "email": "s****************@gmail.com",
    "ns": "c8-labs-54"
  },
  {
    "name": "Praneeth K",
    "email": "p****************@gmail.com",
    "ns": "c8-labs-55"
  },
  {
    "name": "Vishnu V",
    "email": "v****************@gmail.com",
    "ns": "c8-labs-56"
  },
  {
    "name": "G Jeevan kumar",
    "email": "g****************@gmail.com",
    "ns": "c8-labs-57"
  },
  {
    "name": "M Vinay",
    "email": "m****************@gmail.com",
    "ns": "c8-labs-58"
  },
  {
    "name": "Rajender",
    "email": "r****************@gmail.com",
    "ns": "c8-labs-59"
  },
  {
    "name": "Eshwar",
    "email": "e****************@gmail.com",
    "ns": "c8-labs-60"
  },
  {
    "name": "rawtiya",
    "email": "r****************@gmail.com",
    "ns": "c8-labs-61"
  },
  {
    "name": "Vijay MCA",
    "email": "p****************@gmail.com",
    "ns": "c8-labs-62"
  },
  {
    "name": "Siva Puvvada",
    "email": "s****************@gmail.com",
    "ns": "c8-labs-63"
  },
  {
    "name": "Ravi Shetty",
    "email": "r****************@gmail.com",
    "ns": "c8-labs-64"
  },
  {
    "name": "G S Rao",
    "email": "g****************@gmail.com",
    "ns": "c8-labs-65"
  },
  {
    "name": "Karthik V",
    "email": "k****************@gmail.com",
    "ns": "c8-labs-66"
  }
]
;

async function loadGallery(){
    const labGallery = document.querySelector(".lab-gallery");

    const response = await fetch("pages/gallery.json");
    const gallery = await response.json();

    if (labGallery){

        gallery.forEach( item => {
            if (item.id > 0 && item.id < 1000) // some items are marketing images. so lets ignore them. they are however meant for home page rendering.
                labGallery.innerHTML = labGallery.innerHTML + `
                    <div class="lab-gallery-item">
                        <img data-gallery-index="${item.id}" src="${item.src}" alt="${item.title} - ${item.subtitle}" loading="lazy">
                    </div>
                `;

        });
    }
}

function renderStudentTable() {
    const tbody = document.getElementById('studentTable');
    if (!tbody) return;
    tbody.innerHTML = participants.map(p => `
        <tr>
            <td>${toTitleCase(p.name)}</td>
            <td>${p.email}</td>
            <td><a href="/?ns=${p.ns}">${p.ns}</a></td>
        </tr>
    `).join('');
}

function initializeOnboardingTurnstile() {
    const container = document.getElementById('turnstile-container');
    const button = document.getElementById('initOnboarding');
    const status = document.getElementById('turnstile-status');

    if (!container || !button || !status) return;

    if (window.turnstile && !container.dataset.rendered) {
        const siteKey = '0x4AAAAAADuFDLHjWaYBPzei';
        window.turnstile.render(container, {
            sitekey: siteKey,
            theme: 'light',
            callback: function() {
                button.disabled = false;
                button.classList.remove('disabled');
                status.textContent = 'Verification complete. You can now start onboarding.';
                status.classList.add('success');
            },
            'error-callback': function() {     
                button.disabled = true;
                button.classList.add('disabled');
                status.textContent = 'Verification incomplete. Please refresh and try again.';
                status.classList.remove('success');
            },
            'expired-callback': function() {
                button.disabled = true;
                button.classList.add('disabled');
                status.textContent = 'Verification expired. Please complete it again.';
                status.classList.remove('success');
            }
        });
        container.dataset.rendered = 'true';
    } else if (!window.turnstile) {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
        script.async = true;
        script.defer = true;
        script.onload = function() {
            initializeOnboardingTurnstile();
        };
        document.body.appendChild(script);
    }
}

function attachvmSessionOnboarding(){
    const button = document.getElementById('vmSessionOnboarding');
    if (!button) return;

    button.disabled = false;
    button.onclick = function() {
        if (button.disabled) {
            showNote(MSG_CF_VERIFY, 5000);
            return;
        }
        if (window.turnstile && !window.turnstile.getResponse()) {
            showNote(MSG_CF_VERIFY, 5000);
            return;
        }
        invokeVMSessionOnboarding();
    };
}

async function invokeVMSessionOnboarding(){

    // Reset the service log
    const codeBlock = document.querySelector('#copy-text-1a-2 code');
    codeBlock.innerHTML = 'Starting new VM session ...';
        
    const currentToken = await getMyAccessToken(true);
    if (!currentToken) {
        showNote('Unable to retrieve access token.', 9000);
        codeBlock.innerHTML = 'Error #1: Invalid access token. Please try sign-in again. If issue persists, contact administrator.' ;
        return;
    }

    const email = getEmailFromAccessJwt(currentToken);
    if (!email) {
        showNote('Unable to extract email from token.', 9000);
        codeBlock.innerHTML = 'Error #2: Invalid access token. Please try sign-in again. If issue persists, contact administrator.' ;
        return;
    }

    showNote('Invoke onboarding ... check the logs in 1a-2', 18000);

    fetch(urlVMSession, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key' : currentToken,
            'Authorization': 'Bearer ' + currentToken
        }
    })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(`Slate VM Session Status ${response.status}: ${text}`);
                });
            }
            return response.json().catch(() => ({ success: true }));
        })
        .then(result => {
            console.log('Slate VM Session API response:', result);
            showNote('Slate VM Session API invoked successfully. Loading VM session.', 4000 );

            codeBlock.innerHTML = 'VM service status: ' + result.status + ' / ' + result.message
                + '<br/>VM info ' + escapeHtml(JSON.stringify(result.data, null, 2))
                + '<br/>'
                + 'Note:'
                + '<br/>'
                + 'Slate VM takes ~30 seconds to start.'
                + '<br/>'
                + 'The VM session will open in this browser tab.'
                + '<br/>' + '<i>When your work is complete, make sure to Log Out of VM session. The VM remains intact until the applicable access window.</i>'
                + '<br/>';

            // Render the VM session in the main content area.
            if (result?.data?.sessionUrl) {
                const openInNewTabCheckbox = document.getElementById('openInNewTab');
                if (openInNewTabCheckbox?.checked) {
                    window.open(result.data.sessionUrl, '_blank', 'noopener,noreferrer');
                } else {
                    // Embed the VM session in the current page
                    const loaded = loadVMSession(result.data.sessionUrl);

                    // if it fails for any reason, then open in new tab
                    if (!loaded) {
                        showNote('Unable to embed the VM session. Opening a new tab.', 4000);
                        window.open(result.data.sessionUrl, '_blank', 'noopener,noreferrer');
                    }
                }

            }            

        })
        .catch(error => {
            console.error('Failed to invoke Slate Session API:', error);
            showNote('Failed to invoke Slate Session API. See console for details.', 9000);

            codeBlock.innerHTML = 'VM service status: error' 
                                  + '<br/>' + error;
        });        

}

function attachInitOnboardingButton() {
    const button = document.getElementById('initOnboarding');
    if (!button) return;

    button.disabled = true;
    button.classList.add('disabled');
    initializeOnboardingTurnstile();

    button.onclick = function() {
        if (button.disabled) {
            showNote(MSG_CF_VERIFY, 5000);
            return;
        }
        if (window.turnstile && !window.turnstile.getResponse()) {
            showNote(MSG_CF_VERIFY, 5000);
            return;
        }
        // init onboarding for the user and also send email
        sendOnboardingEmail();
        attachvmSessionOnboarding();
    };

    console.log('Attached click event to onboarding button');
}

function attachClearCacheButton() {
    const button = document.getElementById('clearCache');
    if (!button) return;
    button.removeEventListener('click', clearCache);
    button.addEventListener('click', clearCache);
    console.log('Attached click event to clearCache button');
}

// get content for image gallery. beautify with icon etc.
function getContent(item){
    let value = item.title + ( item.subtitle == '' ? '' : ' → ' + item.subtitle );
    if (item.category){
        switch(item.category){
            case 'About'        : return '<i class="fa-solid fa-circle-info"></i>&nbsp;&nbsp;' + value;
            case 'Architecture' : return '<i class="fa-solid fa-sitemap"></i>&nbsp;&nbsp;' + value;
            case 'Database'     : return '<i class="fa-solid fa-database"></i>&nbsp;&nbsp;' + value;
            case 'Deployment'   : return '<i class="fa-solid fa-terminal"></i>&nbsp;&nbsp;' + value;
            case 'Getting Started' : return '<i class="fa-solid fa-rocket"></i>&nbsp;&nbsp;' + value;
            case 'Kubernetes'   : return '<i class="fa-solid fa-cubes"></i>&nbsp;&nbsp;' + value;
            case 'Monitoring'   : return '<i class="fa-solid fa-chart-line"></i>&nbsp;&nbsp;' + value;
            case 'Onboarding'   : return '<i class="fa-solid fa-laptop-code"></i>&nbsp;&nbsp;' + value;
            case 'Overview'     :  return '<i class="fa-solid fa-compass"></i>&nbsp;&nbsp;' + value;
            case 'Security'     : return '<i class="fa-solid fa-shield-halved"></i>&nbsp;&nbsp;' + value;
            case 'Shell'        : return '<i class="fa-solid fa-terminal"></i>&nbsp;&nbsp;' + value;
            case 'Workflow'     : return '<i class="fa-solid fa-diagram-project"></i>&nbsp;&nbsp;' + value;
            case 'Zeebe'        : return '<i class="fa-solid fa-bolt"></i>&nbsp;&nbsp;' + value;
            default             : return item.category + ' ' + value;
        }
    }
    return value;
}

function togglePlayPause(e){ // event e as input
    console.log('in function togglePlayPause...');
    e.preventDefault();
    const buttonPlay = document.getElementById('pauseButton');
    const buttonInput = document.getElementById('play_or_pause');
    
    if (!buttonInput || !buttonPlay) {console.log('Error! no button found for play pause'); return;}

    buttonPlay.classList.add("pressed");

    setTimeout(() => {
        buttonPlay.classList.remove("pressed");
    }, 120);    
    
    if (buttonInput.value == "true") {
        buttonPlay.innerHTML = '<i class="fa-solid fa-pause"></i>';
        buttonInput.value = "false"; 
        console.log('set play pause value to false (pause)');
    }
    else {
        buttonPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
        buttonInput.value = "true";
        console.log('set play pause value to true (play)');
    }
}

function attachTogglePlayPause(){
    const btn = document.getElementById('pauseButton');
    if (!btn) return;

    console.log('registered click event for toggle play pause btn');

    btn.addEventListener('click', (e) => togglePlayPause(e) );
}

function attachGalleryModal() {
    const gallery = document.querySelector('.lab-gallery');
    const modalOverlay = document.getElementById('gallery-modal');
    const modalImage = document.getElementById('gallery-modal-image');
    const modalCaption = document.getElementById('gallery-modal-description');
    const modalCounter = document.getElementById('gallery-modal-counter');

    const closeBtn = document.getElementById('gallery-modal-close');
    const prevBtn = document.getElementById('gallery-modal-prev');
    const nextBtn = document.getElementById('gallery-modal-next');

    if ( !gallery || !modalOverlay || !modalImage || !modalCaption || !modalCounter || !closeBtn || !prevBtn || !nextBtn) {
        return;
    }

    const items = Array.from(gallery.querySelectorAll('.lab-gallery-item img'));
    if (!items.length) return;

    const galleryData = items.map(img => ({
        src: img.src,
        alt: img.alt || 'Gallery image',
        index: Number(img.dataset.galleryIndex || 0)
    }));

    let currentIndex = 0;

    function updateModal(index) {
        currentIndex = (index + galleryData.length) % galleryData.length;
        const item = galleryData[currentIndex];
        modalImage.src = item.src;
        modalImage.alt = item.alt;
        modalCaption.textContent = item.alt; 
        modalCounter.textContent = `${currentIndex + 1} of ${galleryData.length}`;
    }

    function openModal(index) {
        updateModal(index);
        modalOverlay.hidden = false;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modalOverlay.hidden = true;
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    items.forEach((img, idx) => {
        img.addEventListener('click', () => openModal(idx));
    });

    closeBtn.addEventListener('click', closeModal);
    prevBtn.addEventListener('click', () => updateModal(currentIndex - 1));
    nextBtn.addEventListener('click', () => updateModal(currentIndex + 1));

    modalOverlay.addEventListener('click', (event) => {
        if (event.target === modalOverlay) {
            closeModal();
        }
    });

    window.addEventListener('keydown', (event) => {
        if (modalOverlay.hidden) return;
        if (event.key === 'Escape') {
            closeModal();
        }
        if (event.key === 'ArrowLeft') {
            updateModal(currentIndex - 1);
        }
        if (event.key === 'ArrowRight') {
            updateModal(currentIndex + 1);
        }
    });

    console.log('Attached gallery modal events');
}

function attachSupportMetadataButton() { // copy-text-11-1
    const button = document.getElementById('copy-text-11-1');
    if (!button) return;
    button.removeEventListener('click', supportMetadata() );
    button.addEventListener('click', supportMetadata());
    console.log('Attached click event to copy-text-11-1 support metadata button');
    copyToClipboard('copy-text-11-1', "Support Metadata for your account copied");
}

function supportMetadata(){
    const onboardingJson = localStorage.getItem('c8-labs-onboarding');
    if (onboardingJson) {
        try {
            const parsed = JSON.parse(onboardingJson);
            const supportMetadataTextbox = document.getElementById('copy-text-11-1');
            if (!supportMetadataTextbox) return;
            supportMetadataTextbox.innerText = JSON.stringify(parsed, null, 2);
            copyToClipboard('copy-text-11-1', "Metadata copied");
        }catch(error){ 
            console.log(error); 
            showNote("Unable to copy Metadata");
        }
    } else { 
        showNote("Metadata not available. Please send your query without metadata."); 
    }
}

function attachshareToLinkedIn(){
    
    const button = document.getElementById('shareToLinkedIn');
    if (!button) return;
    button.removeEventListener('click', shareToLinkedIn);
    button.addEventListener('click', shareToLinkedIn);
    console.log('Attached click event to shareToLinkedIn button');
}

// init onboarding for the user
async function sendOnboardingEmail() {
    // Reset the service log
    const codeBlock = document.querySelector('#copy-text-1a-1 code');
    codeBlock.innerHTML = 'Onboarding initiated ...';
        
    const currentToken = await getMyAccessToken(true);
    if (!currentToken) {
        showNote('Unable to retrieve access token.', 9000);
        codeBlock.innerHTML = 'Error #1: Invalid access token. Please try sign-in again. If issue persists, contact administrator.' ;
        return;
    }

    const email = getEmailFromAccessJwt(currentToken);
    if (!email) {
        showNote('Unable to extract email from token.', 9000);
        codeBlock.innerHTML = 'Error #2: Invalid access token. Please try sign-in again. If issue persists, contact administrator.' ;
        return;
    }

    // lets post v1 msg - needs community api access
    if (false)
        fetch(`https://${domainName}/postItV1`)
        .then( r => { 
            if (r.ok)
                console.log("Post It v1 complete!"); 
            else 
                console.log("Post It error - ", e);
        } )
        .catch( e => {
            console.error("Post It error - ", e);
        });


    // before invoking onboarding, lets see if payment is required
    // invoke API endpoint to check if payment is required for the user. If payment is required, show a message to the user and return.

    const paymentCheckResponse = await fetch('/pay/check', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key' : currentToken,
            'Authorization': 'Bearer ' + currentToken
        }
    });

    if (!paymentCheckResponse.ok) {
        console.log('Check api call failed with status:', paymentCheckResponse.status);
        showNote('Unable to verify payment status. Please try after sometime.', 6000);
        codeBlock.innerHTML = 'Error #3: Unable to verify payment status due to cf-api failure. If issue persists, contact administrator.' ;
        return;
    } else {

            let data = await paymentCheckResponse.json();

            if (data.status === 'success' && data.data.paymentFlag === false) {
                console.log('Payment flow not required OR payment record found for user: ' + email);
            } else if (data.status === 'success' && data.data.paymentFlag === true) {
                console.log('Initiate payment flow for user: ' + email);
                // Redirect to Part99 page for payment.
                // window.location.href = `pages/Part99.html${window.location.search}`;
                // loadCoursePart('99', 'page-start');
                // show error instead of redirecting to payment page. let user contact admin if payment is done already.
                showNote('Payment verification failed.', 9000);
                codeBlock.innerHTML = `
Error #4: Payment verification failed. Server returned: ${data.message}.
Please contact administrator for assistance.
` ;
                // alert staff members about the failure
                sendFailureAlert(codeBlock.innerHTML, email, data, currentToken);
                return;
            } else {
                console.log('Unexpected response from payment check API:', data);
                codeBlock.innerHTML = `Error #5: Unexpected response from cf-api call. If issue persists, please contact administrator for assistance.` ;
                return;
            }
    }

    showNote('Invoke onboarding ... check the logs in 1a-1', 18000);

    fetch(urlOnboarding, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key' : currentToken,
            'Authorization': 'Bearer ' + currentToken
        }
    })
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    throw new Error(`Status ${response.status}: ${text}`);
                });
            }
            return response.json().catch(() => ({ success: true }));
        })
        .then(result => {
            console.log('Onboarding API response:', result);
            showNote('Onboarding API invoked successfully. ' + result.message );

            codeBlock.innerHTML = 'service status: ' + result.status 
                + '<br/>' + result.message
                + '<br/>Namespace ' + result.data.namespace
                + '<br/>Account provisioned for ' + result.data.email
                + '<br/>';
            // Store the result.data payload in local storage for later use
            try {
                showNote('Saving onboarding metadata');
                localStorage.setItem('c8-labs-onboarding', JSON.stringify(result.data));
                showNote('Sending confirmation email');
                const payload = {
                    to: email,
                    content: 'You are now onboarded to <b>Slate</b> Labs environment.<br/>'
                              + 'Browser onboarding initiated at ' + new Date().toISOString() + '<p/>'
                              + 'Your access is for a limited period only. For details, please visit the site below. If you have any questions, please contact administrator.' 
                              + '<p><a href="https://slate.makelabs.in/#access-plans" target="_blank">Slate Access Plans</a></p>'
                              + '<p><pre style="font-family: monospace; white-space: pre-wrap; background:#f5f5f5; padding:10px; border-radius:4px;">'
                              + escapeHtml(JSON.stringify(result.data, null, 2))
                              + '</pre></p>',
                    subject: 'Onboarding Success - Slate - Learning and Enablement'
                };
                fetch(urlSendMail, {
                          method: 'POST',
                          headers: {
                              'Content-Type': 'application/json',
                              'x-api-key' : currentToken,
                              'Authorization': 'Bearer ' + currentToken
                          },
                          body : JSON.stringify(payload)
                      }).then( (opResponse) => 
                      {
                          if (opResponse.ok) showNote('Sending confirmation email...Done!');
                          
                          metadataCheck();
                      });
                
            } catch (storageError) {
                console.warn('Unable to save onboarding data to localStorage:', storageError);
                throw storageError;
            }
        })
        .catch(error => {
            console.error('Failed to invoke onboarding API:', error);
            showNote('Failed to onboard user. See console for details.', 9000);

            codeBlock.innerHTML = 'service status: error' 
                                  + '<br/>' + error;
        });
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toTitleCase(str) {
  return str.replace(/\b\w/g, char => char.toUpperCase());
}

async function getMyAccessToken(postIt) {
  const url = `https://${domainName}/fetchMyKeys`;

  return fetch(url)
      .then(resp => resp.text())
      .then(html => {
          console.log('Fetched keys:', html);
          const indexOfToken = html.indexOf(domainName);
          let token = indexOfToken !== -1 ? html.substring(indexOfToken + domainName.length) : null;
          if (!token || token.length < 100) {
              return null;
          }
          console.log('Extracted token:', token.trim());
          return token.trim();
      })
      .catch(error => {
          console.error('Failed to fetch access token:', error);
          return null;
      });
}

function getCountryFromAccessJwt(jwt) {
  try {
    const payload = jwt.split('.')[1];
    const decoded = atob(payload);
    const country = JSON.parse(decoded).country;
    return country ? String(country).toUpperCase() : 'US';
  } catch (e) {
    return 'US';
  }
}

function getEmailFromAccessJwt(jwt) {
  try{
    const payload = jwt.split('.')[1];
    const decoded = atob(payload);
    return JSON.parse(decoded).email || 'contact@makelabs.in';
  }catch(e) {return null;}
  
}

function copyNamespace() {
    const ns = document.getElementById("user-namespace").value;

    if (ns)
        navigator.clipboard.writeText(ns)
            .then(() => showNote(`Namespace ${ns} copied!`))
            .catch(() => showNote("Unable to copy namespace."));
    else
        showNote("Namespace not found!");
}

// Check if access is available. 
// Applicable for few sections: 7 (My keys), 9a, 9b, 9c, 9d (Lab Exercises) and 99 (Payment)
async function checkForAccess(mainContent, part){
    if (!(part == 7 || part == 99)) return true;

    // Check if namespace ends with 'c8-labs'
    const nsParam = getQueryParam('ns') || '';
    const accessToken = await getMyAccessToken(false);
    const hasAccess = !!accessToken && !!getEmailFromAccessJwt(accessToken);

    if (true && !hasAccess) {
        const section = mainContent.querySelector('main');
        if (section) {
            section.innerHTML = `
                <p/>
                <div style="padding: 40px 20px; text-align: center; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #e8491d;">
                    <h3 style="color: #e8491d; margin-top: 0;">🔒 Complete Sign In to Continue</h3>
                    <hr/>
                    <p style="color: #666; font-size: 16px;">This section is visible only after user Sign In.</p>
                    <br/>
                    <p style="color: #999; font-size: 16px;">Sign In to verify your access and continue your hands-on learning.</p>
                </div>
            `;
        }
        // scroll to element if present
        const element = document.getElementById('page-start');
        if (element) {
            element.scrollIntoView({
                behavior: 'smooth'
            });
        }
        return false;
    }    

    return true;
}

// invoke to mark selected link as active. This is useful when user refreshes the page and we need to mark the current link as active.
async function activateLink(index){
        console.log('activateLink called with index:', index);
        // Remove active class from all links
        document.querySelectorAll('nav a').forEach(l => { 
            l.classList.remove('nav-active')

            if (index && l.getAttribute('href').includes(`Part${index}.html`)) {
                console.log('Mark as active ', index);
                l.classList.add('nav-active');
            }
        });
}
