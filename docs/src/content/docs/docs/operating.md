---
title: Inviting people
description: How to invite family or friends to use your lukurauha shelf server.
---

Accounts on lukurauha shelf are invite-only. Create an invite link in the EmDash admin and share it with each person. The `Subscriber` role is sufficient to use the shelf.

## Requirements

- A deployed server ([Self-hosting](/docs/self-hosting/)) with an admin account for `/_emdash/admin`
- The invitee's email address

## Create an invite link

1. Sign in to `/_emdash/admin`.
2. Open **Users** in the sidebar and select **Invite User**.
3. Enter the invitee's email address.
4. Change **Role** from the default **Author** to **Subscriber**.
5. Select **Send Invite**. Without a configured email provider, EmDash displays the generated invite URL so you can copy and share it.

Invite links expire after 7 days and work once. Create a new invite if a link expires.

## Accept an invite

The invited person opens the link, registers a passkey to sign in, and goes to `/` to open their private shelf.

:::caution
Tell people before they upload anything that stored books live in your server's database, where the server operator can technically read them (see [Data and storage](/docs/data/)).
:::
