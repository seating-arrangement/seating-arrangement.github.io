# Table finder portal

Staff sign in, search a villa, name or table, and mark villas as seated. Every phone shows the same list live.
GitHub hosts the page. Supabase holds the guest list and the logins.

**Never upload guest files, photos or seating sheets to GitHub.** Import them inside the portal after signing in.

## 1. Create the database (about 10 minutes)
1. Create an account at https://supabase.com and make a new project. Choose the nearest region. Save the database password somewhere safe; the portal does not need it.
2. In `setup.sql`, change `your.email@example.com` and `Your name` at the bottom to your own.
3. Open **SQL Editor**, paste all of `setup.sql` and press **Run**.
4. Open **Authentication > Sign In / Providers** and turn off **Allow new users to sign up**. Leave the Email provider on.
5. Open **Authentication > Users > Add user**. Create your own login with the same email as step 2, and confirm the email automatically.

## 2. Connect the page
1. In **Project Settings > API Keys**, copy the **publishable** key. The project URL is in the project's **Connect** window.
2. Paste both into `config.js`. The publishable key is safe to be public. Never use a secret or service_role key.

## 3. Put it on GitHub
1. Create a repository. On a free GitHub account it must be public for Pages to work, which is why no guest data goes in it.
2. Choose **Add file > Upload files** and drag in everything from this folder, including the `vendor` folder.
3. Open **Settings > Pages**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute or two the link appears there. That is the link for your staff.

## 4. Add staff
1. In Supabase, **Authentication > Users > Add user**: email and a first password, confirmed automatically.
2. In the portal, **Edit list > Staff**: add the same email. **Door** can search and mark seated. **Admin** can also edit the list and staff.
3. Ask them to change the password under **Password** at the bottom of the page.

Forgotten password: delete the user in Supabase and add them again with a new one. Their access stays.
Someone leaves: remove them under **Staff**, and delete the user in Supabase.

## 5. Each event
1. **Edit list > Import file** for a guest file, or **Paste a list** for the F&B seating sheet with its heading row.
2. Test with two phones. Then tap **Reset seated** so the count starts from zero.
3. After the event, tap **Clear the list** so guest details are not kept.

Supabase pauses free projects after about a week without use. Open the dashboard a day or two before an event and press **Resume project** if needed.
