import Sidebar from "./Sidebar";
import Header from "./Header";
import PageContainer from "./PageContainer";

export default function AppLayout({

    children,

    pageTitle,

    pageCrumb,

    stores,

    currentStore,

    onStoreChange

}) {

    return (

        <div className="app">

            <Sidebar />

            <div className="main">

                <Header

                    pageTitle={pageTitle}

                    pageCrumb={pageCrumb}

                    stores={stores}

                    currentStore={currentStore}

                    onStoreChange={onStoreChange}

                />

                <PageContainer>

                    {children}

                </PageContainer>

            </div>

        </div>

    );

}