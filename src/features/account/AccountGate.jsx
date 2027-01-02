import React, { useEffect, useState } from "react";
import App from "../../App.jsx";
import Onboarding from "../onboarding/Onboarding.jsx";
import { loadProfile, profiles, progressKey } from "../onboarding/profile.js";
import { configurePlan } from "../../data/plan.js";
import { valid } from "../../lib/state.js";
import { getSession, setSession, errorText } from "../../api/client.js";
import { useAccount, useSignIn, useSignOut } from "../../queries/auth.js";
import {
  useJourneys,
  useJourney,
  useCreateJourney,
  useSelectJourney,
  useExportBackup,
  useRestoreBackup,
} from "../../queries/journeys.js";
import {
  useJourneySync,
  readDraft,
  draftKey,
} from "../../queries/useJourneySync.js";
import { queryClient } from "../../config/queryClient.js";
import PasswordField from "./PasswordField.jsx";
import { ForgotPasswordScreen, NewPasswordScreen } from "./PasswordScreens.jsx";
import "./account.css";

function download(body, name) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(body, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function AuthScreen({ onSignedIn, onGuest, onForgot, notice }) {
  const [signup, setSignup] = useState(false);
  const sign = useSignIn();
  const [error, setError] = useState("");
  return (
    <div className="account-screen">
      <section className="account-card">
        <h1>Ascent</h1>
        <p>Keep your roadmaps, resources and progress together.</p>
        <h2>{signup ? "Create an account" : "Sign in"}</h2>
        {notice && <p role="status">{notice}</p>}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fields = Object.fromEntries(new FormData(form));
            setError("");
            if (signup && fields.password !== fields.confirmPassword)
              return setError("Passwords do not match.");
            if (new TextEncoder().encode(fields.password).length > 72)
              return setError("Password must be at most 72 bytes.");
            delete fields.confirmPassword;
            try {
              await sign.mutateAsync({ signup, ...fields });
              form.reset();
              onSignedIn();
            } catch (e) {
              setError(errorText(e));
            } finally {
              sign.reset();
            }
          }}
        >
          {signup && (
            <label>
              Name
              <input
                name="fullName"
                autoComplete="name"
                minLength={2}
                maxLength={80}
                required
              />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <PasswordField
            key={signup ? "register" : "login"}
            autoComplete={signup ? "new-password" : "current-password"}
          />
          {signup && (
            <PasswordField
              name="confirmPassword"
              label="Confirm password"
              autoComplete="new-password"
            />
          )}
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={sign.isPending}>
            {sign.isPending ? "Please wait…" : signup ? "Sign up" : "Sign in"}
          </button>
        </form>
        {!signup && (
          <button
            type="button"
            className="link"
            disabled={sign.isPending}
            onClick={onForgot}
          >
            Forgot password?
          </button>
        )}
        <button
          className="link"
          disabled={sign.isPending}
          onClick={() => {
            setError("");
            setSignup(!signup);
            sign.reset();
          }}
        >
          {signup
            ? "Already have an account? Sign in"
            : "New here? Create an account"}
        </button>
        <button className="outline" disabled={sign.isPending} onClick={onGuest}>
          Continue without an account
        </button>
      </section>
    </div>
  );
}
function JourneyView({ user, journey, media, page, onLeave }) {
  const sync = useJourneySync(user, journey);
  const [initial] = useState(() => {
    configurePlan(journey.profile);
    const draft = readDraft(user, journey._id);
    try {
      if (draft?.revision === journey.revision && valid(draft.progress))
        return draft.progress;
    } catch {}
    return journey.progress;
  });
  const leave = async () => {
    if (await sync.flush()) onLeave();
  };
  return (
    <>
      <div className="account-bar">
        <button className="link" onClick={leave}>
          My roadmaps
        </button>
        <span role="status">
          {sync.status === "saved"
            ? "Saved to account"
            : sync.status === "error"
              ? "Not synced"
              : "Saving…"}
        </span>
        {sync.status === "error" && (
          <>
            <button className="outline" onClick={sync.flush}>
              Retry save
            </button>
            <button
              className="outline"
              onClick={() => {
                const progress =
                  sync.unsynced() || readDraft(user, journey._id)?.progress;
                if (progress)
                  download(
                    { profile: journey.profile, progress },
                    "ascent-unsynced.json",
                  );
              }}
            >
              Export unsynced draft
            </button>
          </>
        )}
      </div>
      {sync.error && (
        <div className="account-warning" role="alert">
          {sync.error}{" "}
          <button
            className="link"
            onClick={() => {
              if (
                !confirm(
                  "Discard unsynced changes and reload the server version? Export your draft first.",
                )
              )
                return;
              localStorage.removeItem(draftKey(user, journey._id));
              location.reload();
            }}
          >
            Reload server version
          </button>
        </div>
      )}
      <App
        profile={journey.profile}
        media={media}
        page={page}
        cloud={{ initialProgress: initial, queue: sync.queue, leave }}
      />
    </>
  );
}
function JourneyLoader({ user, id, media, page, onLeave }) {
  const detail = useJourney(user, id);
  if (detail.isPending)
    return <div className="account-screen">Loading journey…</div>;
  if (detail.isError)
    return (
      <div className="account-screen">
        <p role="alert">{errorText(detail.error)}</p>
        <button onClick={() => detail.refetch()}>Retry</button>
        <button onClick={onLeave}>My roadmaps</button>
      </div>
    );
  return (
    <OpenedJourney
      user={user}
      loaded={detail.data}
      media={media}
      page={page}
      onLeave={onLeave}
    />
  );
}
function OpenedJourney({ user, loaded, media, page, onLeave }) {
  const [journey] = useState(loaded);
  const [draft] = useState(() => readDraft(user, journey._id));
  const [resolved, setResolved] = useState(false);
  if (!resolved && draft && draft.revision !== journey.revision)
    return (
      <div className="account-screen">
        <section className="account-card">
          <h2>Unsynced changes found</h2>
          <p>
            A newer server version exists. Save your unsynced edits as a backup
            before continuing.
          </p>
          <button
            className="outline"
            onClick={() =>
              download(
                { profile: journey.profile, progress: draft.progress },
                "ascent-unsynced.json",
              )
            }
          >
            Export unsynced draft
          </button>
          <button
            className="primary"
            onClick={() => {
              if (confirm("Discard local draft and load the server version?")) {
                localStorage.removeItem(draftKey(user, journey._id));
                setResolved(true);
              }
            }}
          >
            Use server version
          </button>
          <button className="link" onClick={onLeave}>
            Back to roadmaps
          </button>
        </section>
      </div>
    );
  configurePlan(journey.profile);
  return (
    <JourneyView
      user={user}
      journey={journey}
      media={media}
      page={page}
      onLeave={onLeave}
    />
  );
}
function AccountWorkspace({
  account,
  media,
  page,
  onLogout,
  onPasswordChanged,
}) {
  const user = account._id;
  const list = useJourneys(user),
    create = useCreateJourney(user),
    select = useSelectJourney(),
    signout = useSignOut();
  const backup = useExportBackup(),
    restore = useRestoreBackup(user);
  const [id, setId] = useState(null),
    [newJourney, setNew] = useState(false),
    [changingPassword, setChangingPassword] = useState(false),
    [error, setError] = useState("");
  const open = async (id) => {
    setError("");
    try {
      await select.mutateAsync(id);
      queryClient.removeQueries({
        queryKey: ["journey", user, id],
        exact: true,
      });
      location.hash = "/";
      setId(id);
    } catch (e) {
      setError(errorText(e));
    }
  };
  const launch = async (profile, progress) => {
    const result = await create.mutateAsync({ profile, progress });
    setNew(false);
    location.hash = "/";
    setId(result._id);
  };
  const migrateLocal = async (p) => {
    setError("");
    try {
      configurePlan(p);
      const raw = JSON.parse(localStorage.getItem(progressKey(p)));
      if (raw && !valid(raw))
        throw Error("Local progress is invalid. Export a backup first.");
      if (
        !confirm(
          "Copy this local journey and its progress to your account? Your local copy will remain.",
        )
      )
        return;
      await launch(p, raw);
    } catch (e) {
      setError(errorText(e));
    }
  };
  if (changingPassword)
    return (
      <NewPasswordScreen
        change
        onBack={() => setChangingPassword(false)}
        onSuccess={onPasswordChanged}
      />
    );
  if (id)
    return (
      <JourneyLoader
        key={id}
        user={user}
        id={id}
        media={media}
        page={page}
        onLeave={() => {
          setId(null);
          list.refetch();
        }}
      />
    );
  if (newJourney)
    return (
      <>
        <div className="account-bar">
          <button
            className="link"
            onClick={() => setNew(false)}
            disabled={create.isPending}
          >
            Back to my roadmaps
          </button>
        </div>
        <Onboarding
          media={media}
          cloudLaunch={launch}
          accountName={account.fullName.slice(0, 60)}
        />
      </>
    );
  const local = [
    ...new Map(
      [loadProfile(), ...profiles()].filter(Boolean).map((p) => [p.id, p]),
    ).values(),
  ];
  const busy =
    select.isPending ||
    create.isPending ||
    signout.isPending ||
    restore.isPending;
  return (
    <div className="account-screen">
      <section className="account-card account-wide">
        <div className="account-heading">
          <div>
            <h1>My roadmaps</h1>
            <p>
              {account.fullName} · {account.email}
            </p>
          </div>
          <button
            className="outline"
            disabled={busy}
            onClick={async () => {
              try {
                await signout.mutateAsync();
                onLogout();
              } catch (e) {
                setError(errorText(e));
              }
            }}
          >
            Sign out
          </button>
        </div>
        <button
          className="outline"
          disabled={busy}
          onClick={() => setChangingPassword(true)}
        >
          Change password
        </button>
        <button
          className="primary"
          disabled={busy}
          onClick={() => setNew(true)}
        >
          + Create roadmap
        </button>
        {list.isPending ? (
          <p>Loading roadmaps…</p>
        ) : list.isError ? (
          <>
            <p role="alert">{errorText(list.error)}</p>
            <button className="outline" onClick={() => list.refetch()}>
              Retry
            </button>
          </>
        ) : list.data.length ? (
          <div className="account-list">
            {list.data.map((p) => (
              <button
                className="outline"
                key={p._id}
                disabled={busy}
                onClick={() => open(p._id)}
              >
                <strong>{p.title}</strong>
                <span>
                  {p.goal} · {p.status.toLowerCase()}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p>No roadmaps yet. Create or import your first one.</p>
        )}
        {local.length > 0 && (
          <>
            <h2>Roadmaps on this device</h2>
            <p>Copy existing guest progress into your account.</p>
            <div className="account-list">
              {local.map((p) => (
                <button
                  key={p.id}
                  className="outline"
                  disabled={busy}
                  onClick={() => migrateLocal(p)}
                >
                  Copy {p.roadmap?.title || "Backend engineering"}
                </button>
              ))}
            </div>
          </>
        )}
        <h2>Account backups</h2>
        <button
          className="outline"
          disabled={backup.isPending || busy}
          onClick={async () => {
            try {
              download(
                await backup.mutateAsync(),
                "ascent-account-backup.json",
              );
            } catch (e) {
              setError(errorText(e));
            }
          }}
        >
          Export all roadmaps
        </button>
        <label className="outline account-file">
          Restore account backup
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              try {
                if (file.size > 25 * 1024 * 1024)
                  throw Error("Backup exceeds 25 MB");
                await restore.mutateAsync(JSON.parse(await file.text()));
              } catch (e) {
                setError(errorText(e));
              }
            }}
          />
        </label>
        {error && <p role="alert">{error}</p>}
      </section>
    </div>
  );
}
export default function AccountGate({ media, page }) {
  const [signed, setSigned] = useState(!!getSession());
  const [guest, setGuest] = useState(
    () => sessionStorage.getItem("ascent-guest") === "yes",
  );
  const [resetToken, setResetToken] = useState(() =>
    new URLSearchParams(location.hash.split("?")[1] || "").get("resetToken"),
  );
  const [forgot, setForgot] = useState(false);
  const [notice, setNotice] = useState("");
  const account = useAccount(signed && resetToken === null);
  useEffect(() => {
    const readLink = () => {
      const token = new URLSearchParams(location.hash.split("?")[1] || "").get(
        "resetToken",
      );
      if (token !== null) {
        setForgot(false);
        setResetToken(token);
      }
    };
    window.addEventListener("hashchange", readLink);
    return () => window.removeEventListener("hashchange", readLink);
  }, []);
  // Strip the one-time token from the address bar/history once read.
  useEffect(() => {
    if (resetToken !== null) {
      const url = new URL(location.href);
      url.hash = "/";
      history.replaceState(history.state, "", url);
    }
  }, [resetToken]);
  const passwordChanged = () => {
    setSession(null);
    queryClient.clear();
    sessionStorage.removeItem("ascent-guest");
    setSigned(false);
    setGuest(false);
    setResetToken(null);
    setForgot(false);
    setNotice("Password updated. Sign in with your new password.");
  };
  useEffect(() => {
    const expired = () => {
      queryClient.clear();
      setSigned(false);
      setGuest(false);
    };
    window.addEventListener("ascent-session-expired", expired);
    return () => window.removeEventListener("ascent-session-expired", expired);
  }, []);
  if (resetToken !== null)
    return (
      <NewPasswordScreen
        token={resetToken}
        onBack={() => {
          setResetToken(null);
          setSession(null);
          queryClient.clear();
          setSigned(false);
          setGuest(false);
          setForgot(false);
        }}
        onSuccess={passwordChanged}
      />
    );
  if (forgot) return <ForgotPasswordScreen onBack={() => setForgot(false)} />;
  if (signed) {
    if (account.isPending)
      return <div className="account-screen">Loading account…</div>;
    if (account.isError)
      return (
        <div className="account-screen">
          <p role="alert">{errorText(account.error)}</p>
          <button onClick={() => account.refetch()}>Retry</button>
          <button
            onClick={() => {
              setSession(null);
              queryClient.clear();
              setSigned(false);
            }}
          >
            Back to sign in
          </button>
        </div>
      );
    return (
      <AccountWorkspace
        key={account.data._id}
        account={account.data}
        media={media}
        page={page}
        onPasswordChanged={passwordChanged}
        onLogout={() => {
          setSigned(false);
          setGuest(false);
        }}
      />
    );
  }
  if (guest) {
    const profile = loadProfile();
    configurePlan(profile);
    return (
      <>
        <div className="account-bar">
          <span>Guest mode · local storage</span>
          <button
            className="outline"
            onClick={() => {
              sessionStorage.removeItem("ascent-guest");
              setGuest(false);
            }}
          >
            Sign in / Create account
          </button>
        </div>
        {profile ? (
          <App key={profile.id} profile={profile} media={media} page={page} />
        ) : (
          <Onboarding media={media} />
        )}
      </>
    );
  }
  return (
    <AuthScreen
      notice={notice}
      onForgot={() => {
        setNotice("");
        setForgot(true);
      }}
      onSignedIn={() => {
        sessionStorage.removeItem("ascent-guest");
        setGuest(false);
        setSigned(true);
      }}
      onGuest={() => {
        sessionStorage.setItem("ascent-guest", "yes");
        setGuest(true);
      }}
    />
  );
}
