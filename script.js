
        // Mobile Menu Toggle
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        mobileMenuBtn.addEventListener('click', function () {
            const isHidden = mobileMenu.classList.toggle('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        });

        mobileMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                mobileMenu.classList.add('hidden');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            });
        });

        // Dual-Pillar Interactive Switcher
        function switchPillar(pillar) {
            const hardwareTab = document.getElementById('pillar-tab-hardware');
            const webTab = document.getElementById('pillar-tab-web');
            const hardwareContent = document.getElementById('pillar-content-hardware');
            const webContent = document.getElementById('pillar-content-web');

            if (pillar === 'hardware') {
                hardwareTab.classList.add('active');
                hardwareTab.setAttribute('aria-selected', 'true');
                webTab.classList.remove('active');
                webTab.setAttribute('aria-selected', 'false');

                hardwareContent.classList.remove('hidden');
                webContent.classList.add('hidden');
            } else {
                webTab.classList.add('active');
                webTab.setAttribute('aria-selected', 'true');
                hardwareTab.classList.remove('active');
                hardwareTab.setAttribute('aria-selected', 'false');

                webContent.classList.remove('hidden');
                hardwareContent.classList.add('hidden');
            }
        }

        // Founding Cohort Spot Claim Helper
        function claimFoundingSpot(spotName) {
            selectActionTab('website');
            const goalsField = document.getElementById('web-goals');
            if (goalsField) {
                goalsField.value = 'Applying for Founding Cohort Spot (' + spotName + '): ';
                setTimeout(function () {
                    goalsField.focus();
                }, 150);
            }
        }

        // 3-in-1 Action Hub Tab Switcher
        let activeActionTab = 'donate';
        let supabaseClient;

        function getSupabaseClient() {
            if (!supabaseClient) {
                if (!window.supabase || !window.SUPABASE_CONFIG) {
                    throw new Error('Supabase is not available. Check the Supabase client and configuration scripts.');
                }

                const config = window.SUPABASE_CONFIG;
                if (!config.url || !config.publishableKey) {
                    throw new Error('Supabase URL or publishable key is missing from supabase-config.js.');
                }

                supabaseClient = window.supabase.createClient(config.url, config.publishableKey);
            }

            return supabaseClient;
        }

        function selectActionTab(tabKey) {
            activeActionTab = tabKey;
            const keys = ['donate', 'request', 'website'];

            document.getElementById('form-confirmation').classList.add('hidden');
            document.getElementById('submission-error').classList.add('hidden');

            keys.forEach(function (key) {
                const btn = document.getElementById('tab-' + key);
                const form = document.getElementById('form-' + key);

                if (key === tabKey) {
                    btn.classList.add('active');
                    btn.setAttribute('aria-selected', 'true');
                    form.classList.remove('hidden');
                } else {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-selected', 'false');
                    form.classList.add('hidden');
                }
            });
        }

        function getSubmissionPayload(form, type) {
            const formData = new FormData(form);

            if (type === 'donate') {
                return {
                    submission_type: 'donate',
                    name: formData.get('name').trim(),
                    email: formData.get('email').trim(),
                    town: formData.get('town').trim(),
                    device_count: Number(formData.get('device_count')),
                    notes: formData.get('notes').trim() || null,
                    receipt_requested: formData.has('receipt_requested')
                };
            }

            if (type === 'request') {
                return {
                    submission_type: 'request',
                    name: formData.get('name').trim(),
                    contact: formData.get('contact').trim(),
                    town: formData.get('town').trim(),
                    need_description: formData.get('need_description').trim()
                };
            }

            return {
                submission_type: 'website',
                name: formData.get('name').trim(),
                email: formData.get('email').trim(),
                town: formData.get('town').trim(),
                current_website: formData.get('current_website').trim() || null,
                project_goals: formData.get('project_goals').trim()
            };
        }

        // Save the submission before showing the success confirmation.
        async function handleActionSubmit(event, type) {
            event.preventDefault();

            const confirmBanner = document.getElementById('form-confirmation');
            const confirmTitle = document.getElementById('confirm-title');
            const confirmMessage = document.getElementById('confirm-message');
            const errorMessage = document.getElementById('submission-error');
            const form = event.currentTarget;
            const submitButton = form.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.textContent;

            errorMessage.classList.add('hidden');
            confirmBanner.classList.add('hidden');
            submitButton.disabled = true;
            submitButton.textContent = 'Submitting...';

            try {
                const { error } = await getSupabaseClient()
                    .from('action_submissions')
                    .insert(getSubmissionPayload(form, type));

                if (error) {
                    throw error;
                }

                if (type === 'donate') {
                    confirmTitle.textContent = 'Laptop Donation Submitted!';
                    confirmMessage.textContent = 'Thank you for supporting Ambition. Our Hardware & Operations Leads will email you within 24 hours to arrange pickup/drop-off and coordinate a written donation acknowledgment through our fiscal sponsor, The Hack Foundation (EIN: 81-2908499).';
                } else if (type === 'request') {
                    confirmTitle.textContent = 'Laptop Request Received!';
                    confirmMessage.textContent = 'We have received your request. As donated laptops are wiped and refurbished by our student team, we will reach out directly to coordinate a free handoff.';
                } else {
                    confirmTitle.textContent = 'Founding Cohort Application Submitted!';
                    confirmMessage.textContent = 'Thank you! Our Web Dev & Outreach Leads will review your project goals and follow up within 48 hours to schedule a quick 20-minute discovery call.';
                }

                form.classList.add('hidden');
                confirmBanner.classList.remove('hidden');
                form.reset();
            } catch (error) {
                console.error('Unable to submit the action form to Supabase.', error);
                errorMessage.textContent = 'We could not submit your response. Please try again in a moment or email contact@ambitionproject.org.';
                errorMessage.classList.remove('hidden');
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = originalButtonText;
            }
        }

        function resetActionForm() {
            document.getElementById('form-confirmation').classList.add('hidden');
            document.getElementById('form-' + activeActionTab).classList.remove('hidden');
            document.getElementById('submission-error').classList.add('hidden');
        }
